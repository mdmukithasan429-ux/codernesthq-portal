'use client';

import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-black flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mx-auto">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Loading...
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Please wait while we prepare the page for you.
          </p>
        </div>
      </div>
    </main>
  );
}