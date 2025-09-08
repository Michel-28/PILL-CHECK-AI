import { MedicineFinder } from '@/components/medicine-finder';
import { Logo } from '@/components/icons';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center p-4 sm:p-8">
      <header className="flex flex-col items-center text-center mb-8">
        <Logo className="h-12 w-12 mb-2 text-primary" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground font-headline">
          MediTranslate AI
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Understand your medication in your language
        </p>
      </header>
      <MedicineFinder />
      <footer className="mt-auto pt-8 text-center text-sm text-muted-foreground">
        <p>
          Disclaimer: This tool is for informational purposes only and is not a
          substitute for professional medical advice.
        </p>
      </footer>
    </main>
  );
}
