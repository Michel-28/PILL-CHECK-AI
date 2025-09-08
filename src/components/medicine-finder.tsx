'use client';

import { useState, useRef, type ChangeEvent } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  Loader2,
  BookOpen,
  AlertTriangle,
  Siren,
  ShieldCheck,
  Languages,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { identifyMedicineFromImage, getMedicineInformation } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const indianLanguages = {
  'hi': 'Hindi',
  'ta': 'Tamil',
  'te': 'Telugu',
  'kn': 'Kannada',
  'ml': 'Malayalam',
  'bn': 'Bengali',
  'gu': 'Gujarati',
  'mr': 'Marathi',
  'pa': 'Punjabi',
  'or': 'Odia',
  'ur': 'Urdu',
};

type MedicineInfoResult = {
  translatedMedicineName: string;
  intendedUse: string;
  sideEffects: string;
  precautions: string;
};

export function MedicineFinder() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [medicineName, setMedicineName] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [result, setResult] = useState<MedicineInfoResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOcrLoading, setOcrLoading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResult(null);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUri = reader.result as string;
        setImagePreview(dataUri);
        setOcrLoading(true);
        try {
          const response = await identifyMedicineFromImage(dataUri);
          if (response.success) {
            setMedicineName(response.data.pillName);
          } else {
            throw new Error(response.error);
          }
        } catch (error) {
          toast({
            variant: 'destructive',
            title: 'OCR Failed',
            description: error instanceof Error ? error.message : 'Could not read text from image.',
          });
          clearImage();
        } finally {
            setOcrLoading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setMedicineName('');
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!medicineName) {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please enter a medicine name or upload an image.',
        });
        return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const response = await getMedicineInformation(medicineName, selectedLanguage === 'en' ? 'English' : indianLanguages[selectedLanguage as keyof typeof indianLanguages]);
      if (response.success) {
        setResult(response.data);
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description:
          error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl shadow-lg">
      <CardHeader>
        <CardTitle>Medicine Information</CardTitle>
        <CardDescription>
          Get details about your medication in your preferred language.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-auto flex-shrink-0">
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <Languages className="mr-2 h-4 w-4" />
                        <SelectValue placeholder="Select Language" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        {Object.entries(indianLanguages).map(([code, name]) => (
                            <SelectItem key={code} value={code}>{name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="w-full text-sm text-muted-foreground">
                Select your preferred language for the results.
            </div>
        </div>

        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload">Upload Image</TabsTrigger>
            <TabsTrigger value="manual">Enter Manually</TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="pt-4">
            {imagePreview ? (
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border">
                <Image
                  src={imagePreview}
                  alt="Medicine preview"
                  fill
                  className="object-contain"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 bg-background/50 hover:bg-background/80 rounded-full h-8 w-8"
                  onClick={clearImage}
                >
                  <X className="h-4 w-4" />
                  <span className="sr-only">Clear image</span>
                </Button>
              </div>
            ) : (
                <label
                    className={cn(
                    'flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent transition-colors border-border'
                    )}
                >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> a medicine box
                    </p>
                    <p className="text-xs text-muted-foreground">
                        PNG, JPG, or WEBP
                    </p>
                    </div>
                    <input
                    ref={fileInputRef}
                    id="dropzone-file"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                    />
                </label>
            )}
          </TabsContent>
          <TabsContent value="manual" className="pt-4">
              <Input
                type="text"
                placeholder="E.g., Paracetamol"
                value={medicineName}
                onChange={(e) => {
                    setMedicineName(e.target.value)
                    if(imagePreview) clearImage()
                }}
                className="w-full"
                />
          </TabsContent>
        </Tabs>
        
        {(isOcrLoading || medicineName) && (
            <div className="p-4 bg-accent rounded-md">
                <p className="text-sm font-semibold text-accent-foreground">Detected Medicine:</p>
                {isOcrLoading ? <Skeleton className="h-6 w-1/2 mt-1" /> : <p className="text-lg font-bold text-primary">{medicineName}</p>}
            </div>
        )}


        <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={isLoading || isOcrLoading || !medicineName}
        >
            {isLoading ? (
            <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Getting Information...
            </>
            ) : (
            'Get Medicine Info'
            )}
        </Button>

        {isLoading && <LoadingState />}
        {result && <ResultDisplay result={result} />}
      </CardContent>
    </Card>
  );
}

const LoadingState = () => (
    <div className="space-y-4 pt-4">
      <Skeleton className="h-8 w-3/4" />
      <div className="space-y-2">
        <Skeleton className="h-6 w-1/4 mb-2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-6 w-1/4 mb-2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-6 w-1/4 mb-2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  );
  
  const ResultDisplay = ({ result }: { result: MedicineInfoResult }) => (
    <div className="space-y-6 pt-4 animate-in fade-in-50">
      <h3 className="text-2xl font-bold text-primary font-headline text-center">{result.translatedMedicineName}</h3>
      
      <InfoCard
        icon={BookOpen}
        title="Intended Use"
        content={result.intendedUse}
      />
      <InfoCard
        icon={AlertTriangle}
        title="Possible Side Effects"
        content={result.sideEffects}
        variant="warning"
      />
      <InfoCard
        icon={ShieldCheck}
        title="Precautions"
        content={result.precautions}
        variant="safe"
      />
    </div>
  );
  
  type InfoCardProps = {
      icon: React.ElementType;
      title: string;
      content: string;
      variant?: 'default' | 'warning' | 'safe';
  }

  const InfoCard = ({ icon: Icon, title, content, variant = 'default'}: InfoCardProps) => (
    <Card className={cn(
        "shadow-sm",
        {
            "bg-warning/20 border-warning": variant === 'warning',
            "bg-safe/20 border-safe": variant === 'safe',
        }
    )}>
        <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
            <div className={cn("p-2 rounded-full", {
                "bg-warning/20 text-warning-foreground": variant === 'warning',
                "bg-safe/20 text-safe-foreground": variant === 'safe',
                "bg-accent text-accent-foreground": variant === 'default'
            })}>
                <Icon className="h-6 w-6" />
            </div>
            <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">{content}</p>
        </CardContent>
    </Card>
  )
