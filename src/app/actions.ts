'use server';

import { identifyPillFromImage } from '@/ai/flows/identify-pill-from-image';
import { assessPillSafety } from '@/ai/flows/assess-pill-safety';

type ActionResponse =
  | {
      success: true;
      data: {
        pillName: string;
        identificationConfidence: number;
        isSafe: boolean;
        safetyReason: string;
        safetyConfidence: number;
      };
    }
  | {
      success: false;
      error: string;
    };

export async function identifyAndAssessPill(
  photoDataUri: string
): Promise<ActionResponse> {
  if (!photoDataUri) {
    return { success: false, error: 'No image data provided.' };
  }

  try {
    // Step 1: Identify the pill from the image
    const identificationResult = await identifyPillFromImage({ photoDataUri });

    if (!identificationResult?.pillName) {
      return {
        success: false,
        error: 'Could not identify the pill from the image.',
      };
    }

    // Step 2: Assess the safety of the identified pill
    const safetyResult = await assessPillSafety({
      pillName: identificationResult.pillName,
    });
    
    if (typeof safetyResult?.isSafe !== 'boolean') {
        return {
            success: false,
            error: 'Could not assess pill safety.'
        }
    }

    return {
      success: true,
      data: {
        pillName: identificationResult.pillName,
        identificationConfidence: identificationResult.confidence,
        isSafe: safetyResult.isSafe,
        safetyReason: safetyResult.reason,
        safetyConfidence: safetyResult.confidence,
      },
    };
  } catch (error) {
    console.error('Pill identification and assessment failed:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred during AI processing.',
    };
  }
}
