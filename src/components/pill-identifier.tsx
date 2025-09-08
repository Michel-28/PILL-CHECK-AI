'use client';

import { useState, useRef, type ChangeEvent, type DragEvent } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { identifyAndAssessPill } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type PillIdentificationResult = {
  pillName: string;
  identificationConfidence: number;
  isSafe: boolean;
  safetyReason: string;
  safetyConfidence: number;
};

export function PillIdentifier() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<PillIdentificationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    } else {
      toast({
        variant: 'destructive',
        title: 'Invalid File',
        description: 'Please select an image file.',
      });
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragEnter = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
        handleFileSelect(file);
    }
  };

  const handleSubmit = async () => {
    if (!imagePreview) return;
    setIsLoading(true);
    setResult(null);
    try {
      const response = await identifyAndAssessPill(imagePreview);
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

  const clearImage = () => {
    setImagePreview(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="w-full max-w-lg shadow-lg">
      <CardHeader>
        <CardTitle>Pill Identifier</CardTitle>
        <CardDescription>
          Upload a photo of a pill to identify it and check its safety.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!imagePreview && (
          <label
            className={cn(
              'flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent transition-colors',
              isDragging ? 'border-primary bg-accent' : 'border-border'
            )}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
              <p className="mb-2 text-sm text-muted-foreground">
                <span className="font-semibold">Click to upload</span> or drag and drop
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

        {imagePreview && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border">
            <Image
              src={imagePreview}
              alt="Pill preview"
              fill
              className="object-contain"
              data-ai-hint="pill photo"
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
        )}

        {isLoading && <LoadingState />}
        {result && <ResultDisplay result={result} />}
      </CardContent>
      {imagePreview && (
        <CardFooter>
          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={isLoading || !imagePreview}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Identify Pill'
            )}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

const LoadingState = () => (
  <div className="space-y-4 pt-4">
    <Skeleton className="h-8 w-3/4" />
    <Skeleton className="h-6 w-1/4" />
    <div className="space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  </div>
);

const ResultDisplay = ({ result }: { result: PillIdentificationResult }) => (
  <div className="space-y-4 pt-4 animate-in fade-in-50">
    <div>
      <h3 className="text-2xl font-bold font-headline">{result.pillName}</h3>
      <p className="text-sm text-muted-foreground">
        AI Identification Confidence
      </p>
      <div className="flex items-center gap-2">
        <Progress value={result.identificationConfidence * 100} className="w-full" />
        <span className="font-mono text-sm font-semibold">
          {(result.identificationConfidence * 100).toFixed(0)}%
        </span>
      </div>
    </div>
    <div
      className={cn(
        'p-4 rounded-lg',
        result.isSafe ? 'bg-safe text-safe-foreground' : 'bg-warning text-warning-foreground'
      )}
    >
      <div className="flex items-start gap-3">
        {result.isSafe ? (
          <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="h-6 w-6 flex-shrink-0 mt-0.5" />
        )}
        <div className="flex-1">
          <h4 className="font-bold">
            {result.isSafe ? 'Assessment: Likely Safe' : 'Warning: Potentially Unsafe'}
          </h4>
          <p className="text-sm">{result.safetyReason}</p>
        </div>
      </div>
    </div>
  </div>
);
