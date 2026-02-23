import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Calendar, Trophy, Sparkles } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 p-8 md:p-12">
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Master Your UPSC Journey with CivilsCompass
          </h1>
          <p className="text-lg text-muted-foreground mb-6">
            Daily updates, comprehensive exams, and structured learning paths to help you achieve your civil services dream.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button size="lg" onClick={() => navigate({ to: '/daily-updates' })} className="bg-amber-600 hover:bg-amber-700">
              <BookOpen className="mr-2 h-5 w-5" />
              Explore Updates
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate({ to: '/exams' })}>
              <Trophy className="mr-2 h-5 w-5" />
              Take Exams
            </Button>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-10">
          <img src="/assets/generated/hero-banner.dim_1200x400.png" alt="" className="h-full w-full object-cover" />
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-3 gap-6">
        <Card className="border-amber-200 dark:border-amber-900/30 hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-4">
              <BookOpen className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <CardTitle>Daily Updates</CardTitle>
            <CardDescription>
              Stay current with the latest UPSC news, current affairs, and study materials updated every day.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="ghost" onClick={() => navigate({ to: '/daily-updates' })} className="w-full">
              View Updates →
            </Button>
          </CardContent>
        </Card>

        <Card className="border-orange-200 dark:border-orange-900/30 hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4">
              <Calendar className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <CardTitle>Weekly & Monthly Exams</CardTitle>
            <CardDescription>
              Test your knowledge with structured weekly and monthly exams designed to match UPSC patterns.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="ghost" onClick={() => navigate({ to: '/exams' })} className="w-full">
              Browse Exams →
            </Button>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-900/30 hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle>Premium Access</CardTitle>
            <CardDescription>
              Unlock advanced content, exclusive exams, and detailed analytics with premium subscriptions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="ghost" onClick={() => navigate({ to: '/subscription' })} className="w-full">
              View Plans →
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-amber-600 to-orange-600 dark:from-amber-700 dark:to-orange-700 rounded-2xl p-8 md:p-12 text-white">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Begin Your Preparation?</h2>
          <p className="text-amber-50 mb-6">
            Join thousands of aspirants who are preparing smarter with our comprehensive platform.
          </p>
          <Button size="lg" variant="secondary" onClick={() => navigate({ to: '/subscription' })}>
            Get Started Today
          </Button>
        </div>
      </section>
    </div>
  );
}
