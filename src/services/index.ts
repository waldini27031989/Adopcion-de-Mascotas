import { persistence } from '../data/persistence';
import { session } from '../session';
import { canvasImageProcessor } from '../lib/canvasImageProcessor';
import { createAdoptionService } from './adoptionService';
import { createAuthService } from './authService';
import { createDemoService } from './demoService';
import { createFavoriteService } from './favoriteService';
import { createNoticeService } from './noticeService';
import { createPetService } from './petService';
import { createPhotoService } from './photoService';

export type { AdoptionService, RequestRefusal, RequestResult, ResolveRefusal, ResolveResult } from './adoptionService';
export type { DemoService } from './demoService';
export type { FavoriteResult, FavoriteService } from './favoriteService';
export type { NoticeService } from './noticeService';
export type { AuthService, RegisterResult } from './authService';
export type { AvailabilityResult, PetService, PhotoChange, PublishField, PublishResult } from './petService';
export type { PhotoService, PrepareResult, NewPhoto, StorageStatus } from './photoService';

/** Application services, wired to the real persistence and the tab's session. */
export const authService = createAuthService(persistence, session);
export const photoService = createPhotoService(persistence, canvasImageProcessor);
export const petService = createPetService(persistence, photoService);
export const adoptionService = createAdoptionService(persistence);
export const noticeService = createNoticeService(persistence);
export const favoriteService = createFavoriteService(persistence);
export const demoService = createDemoService(persistence);
