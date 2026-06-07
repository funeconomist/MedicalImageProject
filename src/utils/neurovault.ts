import type { NeuroVaultImage } from '../types/medical';

const NEUROVAULT_API = 'https://neurovault.org/api';

export async function searchNeuroVaultImages(
  query: string,
  limit = 20
): Promise<NeuroVaultImage[]> {
  const url = `${NEUROVAULT_API}/images/?format=json&limit=${limit}&search=${encodeURIComponent(query)}`;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`NeuroVault API error: ${response.status}`);

  const data = await response.json();
  return data.results || [];
}

export function getNiftiUrl(imageFileUrl: string): string {
  return imageFileUrl.replace('http://', 'https://');
}

export const SAMPLE_DATASETS = [
  {
    id: 'papaya-brain',
    name: 'MNI152 Brain Template',
    description: 'Standard T1-weighted brain template (1mm isotropic)',
    url: 'https://cdn.jsdelivr.net/gh/rii-mango/Papaya@master/tests/data/sample_image.nii.gz',
  },
  {
    id: 'neurovault-grand-mean',
    name: 'fMRI Grand Mean',
    description: 'Grand mean BOLD fMRI activation map from NeuroVault',
    url: 'https://neurovault.org/media/images/806/GrandMean.nii.gz',
  },
  {
    id: 'neurovault-pain',
    name: 'Pain Response Map',
    description: 'Uncorrected pain response statistical map (Articaine study)',
    url: 'https://neurovault.org/media/images/115/all_uncorrected_Phase1_2.nii.gz',
  },
];
