import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Mix in authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
    email : Text;
  };

  // Data models
  public type NewsUpdate = {
    id : Nat;
    title : Text;
    content : Text;
    publicationDate : Time.Time;
    category : Text;
    visible : Bool;
    requiresSubscription : SubscriptionTier; // Minimum tier required
  };

  public type Question = {
    questionText : Text;
    options : [Text];
    correctAnswer : Nat;
    difficulty : Text;
  };

  public type Exam = {
    id : Nat;
    examType : Text;
    title : Text;
    description : Text;
    duration : Nat;
    totalMarks : Nat;
    scheduledDate : Time.Time;
    published : Bool;
    questions : [Question];
    requiresSubscription : SubscriptionTier; // Minimum tier required
  };

  public type ExamAttempt = {
    id : Nat;
    user : Principal;
    examId : Nat;
    responses : [Nat];
    timeTaken : Nat;
    timestamp : Time.Time;
    score : Nat;
    completed : Bool;
  };

  public type SubscriptionTier = {
    #free;
    #basic;
    #premium;
  };

  public type UserSubscription = {
    tier : SubscriptionTier;
    expirationDate : ?Time.Time;
  };

  // Storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let newsUpdates = Map.empty<Nat, NewsUpdate>();
  let exams = Map.empty<Nat, Exam>();
  let examAttempts = Map.empty<Nat, ExamAttempt>();
  let userSubscriptions = Map.empty<Principal, UserSubscription>();

  // Id counters
  var nextNewsId : Nat = 1;
  var nextExamId : Nat = 1;
  var nextAttemptId : Nat = 1;

  // Helper functions
  private func getUserSubscriptionTier(user : Principal) : SubscriptionTier {
    switch (userSubscriptions.get(user)) {
      case (?subscription) {
        // Check if subscription is expired
        switch (subscription.expirationDate) {
          case (?expDate) {
            if (Time.now() > expDate) {
              #free
            } else {
              subscription.tier;
            };
          };
          case null { subscription.tier };
        };
      };
      case null { #free };
    };
  };

  private func hasSubscriptionAccess(userTier : SubscriptionTier, requiredTier : SubscriptionTier) : Bool {
    switch (userTier, requiredTier) {
      case (#premium, _) { true };
      case (#basic, #basic) { true };
      case (#basic, #free) { true };
      case (#free, #free) { true };
      case (_, _) { false };
    };
  };

  private func calculateScore(exam : Exam, responses : [Nat]) : Nat {
    var score = 0;
    let questions = exam.questions;
    let marksPerQuestion = exam.totalMarks / questions.size();

    for (i in Nat.range(0, Nat.min(responses.size(), questions.size()))) {
      if (responses[i] == questions[i].correctAnswer) {
        score += marksPerQuestion;
      };
    };
    score;
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // News & Updates
  public shared ({ caller }) func createNewsUpdate(
    title : Text,
    content : Text,
    category : Text,
    requiresSubscription : SubscriptionTier,
  ) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create news updates");
    };
    let newsUpdate : NewsUpdate = {
      id = nextNewsId;
      title;
      content;
      publicationDate = Time.now();
      category;
      visible = true;
      requiresSubscription;
    };
    newsUpdates.add(nextNewsId, newsUpdate);
    let id = nextNewsId;
    nextNewsId += 1;
    id;
  };

  public shared ({ caller }) func updateNewsVisibility(newsId : Nat, visible : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update news visibility");
    };
    switch (newsUpdates.get(newsId)) {
      case (?update) {
        let updatedNews = {
          id = update.id;
          title = update.title;
          content = update.content;
          publicationDate = update.publicationDate;
          category = update.category;
          visible;
          requiresSubscription = update.requiresSubscription;
        };
        newsUpdates.add(newsId, updatedNews);
      };
      case null {
        Runtime.trap("News update not found");
      };
    };
  };

  public query ({ caller }) func getVisibleNewsUpdates() : async [NewsUpdate] {
    let userTier = getUserSubscriptionTier(caller);
    let allNews = newsUpdates.values().toArray();

    let accessibleNews = allNews.filter(
      func(update) {
        update.visible and hasSubscriptionAccess(userTier, update.requiresSubscription);
      }
    );

    accessibleNews.sort(
      func(a, b) { Nat.compare(b.id, a.id) },
    );
  };

  public query ({ caller }) func getAllNewsUpdates() : async [NewsUpdate] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all news updates");
    };
    let allNews = newsUpdates.values().toArray();
    allNews.sort(
      func(a, b) { Nat.compare(b.id, a.id) },
    );
  };

  // Exams
  public shared ({ caller }) func createExam(
    examType : Text,
    title : Text,
    description : Text,
    duration : Nat,
    totalMarks : Nat,
    scheduledDate : Time.Time,
    questions : [Question],
    requiresSubscription : SubscriptionTier,
  ) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create exams");
    };
    let exam : Exam = {
      id = nextExamId;
      examType;
      title;
      description;
      duration;
      totalMarks;
      scheduledDate;
      published = false;
      questions;
      requiresSubscription;
    };
    exams.add(nextExamId, exam);
    let id = nextExamId;
    nextExamId += 1;
    id;
  };

  public shared ({ caller }) func publishExam(examId : Nat, published : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can publish exams");
    };
    switch (exams.get(examId)) {
      case (?exam) {
        let updatedExam = {
          id = exam.id;
          examType = exam.examType;
          title = exam.title;
          description = exam.description;
          duration = exam.duration;
          totalMarks = exam.totalMarks;
          scheduledDate = exam.scheduledDate;
          published;
          questions = exam.questions;
          requiresSubscription = exam.requiresSubscription;
        };
        exams.add(examId, updatedExam);
      };
      case null {
        Runtime.trap("Exam not found");
      };
    };
  };

  public query ({ caller }) func getAvailableExams() : async [Exam] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view exams");
    };

    let userTier = getUserSubscriptionTier(caller);
    let allExams = exams.values().toArray();

    let accessibleExams = allExams.filter(
      func(exam) {
        exam.published and hasSubscriptionAccess(userTier, exam.requiresSubscription);
      }
    );

    // Return exams without correct answers
    accessibleExams.map(
      func(exam) {
        {
          id = exam.id;
          examType = exam.examType;
          title = exam.title;
          description = exam.description;
          duration = exam.duration;
          totalMarks = exam.totalMarks;
          scheduledDate = exam.scheduledDate;
          published = exam.published;
          questions = exam.questions.map(
            func(q) {
              {
                questionText = q.questionText;
                options = q.options;
                correctAnswer = 0; // Hide correct answer
                difficulty = q.difficulty;
              };
            }
          );
          requiresSubscription = exam.requiresSubscription;
        };
      }
    );
  };

  public query ({ caller }) func getAllExams() : async [Exam] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all exams");
    };
    exams.values().toArray();
  };

  public shared ({ caller }) func attemptExam(examId : Nat, responses : [Nat], timeTaken : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can attempt exams");
    };

    // Check if exam exists and is published
    let exam = switch (exams.get(examId)) {
      case (?e) { e };
      case null {
        Runtime.trap("Exam not found");
      };
    };

    if (not exam.published) {
      Runtime.trap("Exam is not published");
    };

    // Check subscription access
    let userTier = getUserSubscriptionTier(caller);
    if (not hasSubscriptionAccess(userTier, exam.requiresSubscription)) {
      Runtime.trap("Insufficient subscription tier for this exam");
    };

    // Validate responses length
    if (responses.size() != exam.questions.size()) {
      Runtime.trap("Invalid number of responses");
    };

    // Calculate score
    let score = calculateScore(exam, responses);

    let attempt : ExamAttempt = {
      id = nextAttemptId;
      user = caller;
      examId;
      responses;
      timeTaken;
      timestamp = Time.now();
      score;
      completed = true;
    };

    examAttempts.add(nextAttemptId, attempt);
    let id = nextAttemptId;
    nextAttemptId += 1;
    id;
  };

  public query ({ caller }) func getMyExamAttempts() : async [ExamAttempt] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their attempts");
    };

    let allAttempts = examAttempts.values().toArray();
    allAttempts.filter(
      func(attempt) { attempt.user == caller }
    );
  };

  public query ({ caller }) func getExamAttempt(attemptId : Nat) : async ?ExamAttempt {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view exam attempts");
    };

    switch (examAttempts.get(attemptId)) {
      case (?attempt) {
        // Users can only view their own attempts, admins can view all
        if (attempt.user == caller or AccessControl.isAdmin(accessControlState, caller)) {
          ?attempt;
        } else {
          Runtime.trap("Unauthorized: Can only view your own attempts");
        };
      };
      case null { null };
    };
  };

  public query ({ caller }) func getAllExamAttempts() : async [ExamAttempt] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all attempts");
    };
    examAttempts.values().toArray();
  };

  // Subscriptions
  public shared ({ caller }) func activateSubscription(tier : SubscriptionTier, expirationDate : ?Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can activate subscriptions");
    };

    let subscription : UserSubscription = {
      tier;
      expirationDate;
    };
    userSubscriptions.add(caller, subscription);
  };

  public shared ({ caller }) func adminActivateSubscription(
    user : Principal,
    tier : SubscriptionTier,
    expirationDate : ?Time.Time,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can activate subscriptions for other users");
    };

    let subscription : UserSubscription = {
      tier;
      expirationDate;
    };
    userSubscriptions.add(user, subscription);
  };

  public query ({ caller }) func getMySubscription() : async ?UserSubscription {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view subscriptions");
    };
    userSubscriptions.get(caller);
  };

  public query ({ caller }) func getUserSubscription(user : Principal) : async ?UserSubscription {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own subscription");
    };
    userSubscriptions.get(user);
  };

  public query ({ caller }) func getAllSubscriptions() : async [(Principal, UserSubscription)] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all subscriptions");
    };
    userSubscriptions.entries().toArray();
  };
};

