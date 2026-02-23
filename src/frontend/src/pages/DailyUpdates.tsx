import { useState } from 'react';
import { useGetVisibleNewsUpdates } from '../hooks/useQueries';
import UpdateCard from '../components/UpdateCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen } from 'lucide-react';

export default function DailyUpdates() {
  const { data: updates, isLoading, error } = useGetVisibleNewsUpdates();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load updates. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  const categories = updates
    ? ['all', ...Array.from(new Set(updates.map((u) => u.category)))]
    : ['all'];

  const filteredUpdates =
    selectedCategory === 'all'
      ? updates
      : updates?.filter((u) => u.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
          <BookOpen className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Daily Updates</h1>
          <p className="text-muted-foreground">Stay informed with the latest UPSC news and study materials</p>
        </div>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat} className="capitalize">
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-3 p-6 border rounded-lg">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ))}
            </div>
          ) : filteredUpdates && filteredUpdates.length > 0 ? (
            <div className="space-y-4">
              {filteredUpdates.map((update) => (
                <UpdateCard key={update.id.toString()} update={update} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No updates available in this category.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
