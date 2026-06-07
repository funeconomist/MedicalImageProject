import { useState } from 'react';
import { SAMPLE_DATASETS, searchNeuroVaultImages, getNiftiUrl } from '../utils/neurovault';
import type { NeuroVaultImage } from '../types/medical';

interface DatasetBrowserProps {
  onLoadDataset: (url: string, name: string) => void;
  isLoading: boolean;
}

export function DatasetBrowser({ onLoadDataset, isLoading }: DatasetBrowserProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NeuroVaultImage[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchError('');
    try {
      const results = await searchNeuroVaultImages(searchQuery);
      setSearchResults(results);
      if (results.length === 0) setSearchError('No results found');
    } catch {
      setSearchError('Search failed. The NeuroVault API may be temporarily unavailable.');
    } finally {
      setSearching(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="px-3 py-1.5 text-xs rounded border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
      >
        Browse Datasets
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setIsOpen(false)}>
      <div
        className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg w-[600px] max-h-[80vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Dataset Browser</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-lg"
          >
            x
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto">
          <div>
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              Sample Datasets
            </h3>
            <div className="space-y-1">
              {SAMPLE_DATASETS.map((ds) => (
                <button
                  key={ds.id}
                  disabled={isLoading}
                  onClick={() => {
                    onLoadDataset(ds.url, ds.name);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded border border-[var(--border)] hover:border-[var(--accent)] transition-colors disabled:opacity-50"
                >
                  <div className="text-xs font-bold text-[var(--text-primary)]">{ds.name}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{ds.description}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              NeuroVault API Search
            </h3>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search brain maps (e.g., motor, visual, memory)"
                className="flex-1 px-3 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                onClick={handleSearch}
                disabled={searching}
                className="px-3 py-1.5 text-xs rounded bg-[var(--accent)] text-white hover:bg-[var(--accent)]/80 disabled:opacity-50 transition-colors"
              >
                {searching ? '...' : 'Search'}
              </button>
            </div>

            {searchError && (
              <div className="text-xs text-[var(--danger)] py-2">{searchError}</div>
            )}

            <div className="space-y-1 max-h-60 overflow-y-auto">
              {searchResults.map((img) => (
                <button
                  key={img.id}
                  disabled={isLoading}
                  onClick={() => {
                    onLoadDataset(getNiftiUrl(img.file), img.name);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded border border-[var(--border)] hover:border-[var(--accent)] transition-colors disabled:opacity-50"
                >
                  <div className="text-xs font-bold text-[var(--text-primary)]">{img.name}</div>
                  <div className="text-xs text-[var(--text-secondary)] truncate">
                    {img.map_type || 'Unknown'} | ID: {img.id}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-[var(--text-secondary)] border-t border-[var(--border)] pt-3">
            Data sourced from{' '}
            <span className="text-[var(--accent)]">NeuroVault.org</span> REST API.
            All datasets are publicly available brain imaging studies in NIfTI format.
          </div>
        </div>
      </div>
    </div>
  );
}
