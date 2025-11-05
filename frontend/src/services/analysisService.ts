// FIX: Use relative paths for module imports.
import { api } from './api';
import type { TemplatedQuery } from '../../shared/types';

export const getAnalysis = (question: string): Promise<string> => {
    return api.post<string>('/analysis', { question });
};

export const getTemplates = (): Promise<TemplatedQuery[]> => {
    return api.get<TemplatedQuery[]>('/analysis/templates');
};