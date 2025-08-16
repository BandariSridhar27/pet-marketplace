import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { breederApi } from '@/lib/api';
import toast from 'react-hot-toast';

// Dashboard hook
export const useBreederDashboard = () => {
  return useQuery({
    queryKey: ['breeder', 'dashboard'],
    queryFn: () => breederApi.getDashboard(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Profile hook
export const useBreederProfile = () => {
  return useQuery({
    queryKey: ['breeder', 'profile'],
    queryFn: () => breederApi.getProfile(),
  });
};

// Update profile hook
export const useUpdateBreederProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => breederApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['breeder', 'profile'] });
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update profile');
    },
  });
};

// Pets hooks
export const useBreederPets = (params?: {
  status?: string;
  skip?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['breeder', 'pets', params],
    queryFn: () => breederApi.getPets(params),
  });
};

export const useCreatePet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => breederApi.createPet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['breeder', 'pets'] });
      queryClient.invalidateQueries({ queryKey: ['breeder', 'dashboard'] });
      toast.success('Pet added successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to add pet');
    },
  });
};

export const useUpdatePet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ petId, data }: { petId: number; data: any }) =>
      breederApi.updatePet(petId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['breeder', 'pets'] });
      toast.success('Pet updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update pet');
    },
  });
};

export const useDeletePet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (petId: number) => breederApi.deletePet(petId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['breeder', 'pets'] });
      queryClient.invalidateQueries({ queryKey: ['breeder', 'dashboard'] });
      toast.success('Pet listing deactivated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete pet');
    },
  });
};

export const useUploadPetImages = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ petId, files }: { petId: number; files: File[] }) =>
      breederApi.uploadPetImages(petId, files),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['breeder', 'pets'] });
      toast.success('Images uploaded successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to upload images');
    },
  });
};

// Orders hook
export const useBreederOrders = (params?: {
  status?: string;
  skip?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['breeder', 'orders', params],
    queryFn: () => breederApi.getOrders(params),
  });
};

// Analytics hook
export const useBreederAnalytics = (period: string = '30days') => {
  return useQuery({
    queryKey: ['breeder', 'analytics', period],
    queryFn: () => breederApi.getAnalytics(period),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// License upload hook
export const useUploadLicense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => breederApi.uploadLicense(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['breeder', 'profile'] });
      toast.success('License uploaded successfully. Verification pending.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to upload license');
    },
  });
};

// Custom hook to check if breeder is verified
export const useIsBreederVerified = () => {
  const { data: profile } = useBreederProfile();
  return profile?.data?.license_status === 'verified';
};