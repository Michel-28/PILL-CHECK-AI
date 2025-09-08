'use server';

import { identifyPillFromImage } from '@/ai/flows/identify-pill-from-image';
import { getMedicineInfo } from '@/ai/flows/get-medicine-info';

type IdentifyActionResponse =
  | {
      success: true;
      data: {
        pillName: string;
      };
    }
  | {
      success: false;
      error: string;
    };
    
export async function identifyMedicineFromImage(
    photoDataUri: string
): Promise<IdentifyActionResponse> {
    if (!photoDataUri) {
        return { success: false, error: 'No image data provided.' };
    }

    try {
        const identificationResult = await identifyPillFromImage({ photoDataUri });
        if (!identificationResult?.pillName) {
        return {
            success: false,
            error: 'Could not identify the medicine from the image.',
        };
        }

        return {
            success: true,
            data: {
                pillName: identificationResult.pillName
            }
        }
    } catch(error) {
        console.error('Pill identification failed:', error);
        return {
        success: false,
        error:
            error instanceof Error
            ? error.message
            : 'An unexpected error occurred during AI processing.',
        };
    }
}


type MedicineInfoActionResponse =
  | {
      success: true;
      data: {
        translatedMedicineName: string;
        intendedUse: string;
        sideEffects: string;
        precautions: string;
      };
    }
  | {
      success: false;
      error: string;
    };

export async function getMedicineInformation(
    medicineName: string,
    language: string
): Promise<MedicineInfoActionResponse> {
    if (!medicineName || !language) {
        return { success: false, error: 'Medicine name and language are required.' };
    }

    try {
        const result = await getMedicineInfo({ medicineName, language });
        return {
            success: true,
            data: result,
        }
    } catch(error) {
        console.error('Getting medicine info failed:', error);
        return {
            success: false,
            error:
                error instanceof Error
                ? error.message
                : 'An unexpected error occurred during AI processing.',
        };
    }
}
