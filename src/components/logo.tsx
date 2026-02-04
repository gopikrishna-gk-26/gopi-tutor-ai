import { BrainCircuit } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2" aria-label="EduGenius Home">
      <BrainCircuit className="h-7 w-7 text-primary" />
      <h1 className="font-headline text-2xl font-bold text-primary">EduGenius</h1>
    </div>
  );
}
