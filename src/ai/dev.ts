import { config } from 'dotenv';
config();

import '@/ai/flows/identify-pill-from-image.ts';
import '@/ai/flows/assess-pill-safety.ts';
import '@/ai/flows/get-medicine-info.ts';
