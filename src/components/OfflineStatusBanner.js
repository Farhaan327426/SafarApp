// @ts-check
/**
 * SAFAR — Offline & Network Status Banner
 * Renders honest network connectivity and tariff cache freshness notices.
 * Implemented with React.createElement for zero-dependency universal ESM compatibility.
 */

import React from 'react';
import { WifiOff, AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * @param {object} props
 * @param {import('../types/transit').NetworkCondition} props.networkCondition
 * @param {import('../types/transit').DataFreshness} props.dataFreshness
 * @param {string | null} [props.activeScheduleId]
 * @param {number | null} [props.lastSyncedAt]
 * @param {() => void} [props.onRetry]
 */
export function OfflineStatusBanner({
  networkCondition,
  dataFreshness,
  activeScheduleId,
  lastSyncedAt,
  onRetry
}) {
  if (networkCondition === 'ONLINE' && dataFreshness === 'CACHE_FRESH') {
    return null;
  }

  // Case 1: Stale/expired cached tariff schedule
  if (dataFreshness === 'CACHE_STALE') {
    return React.createElement(
      'div',
      {
        role: 'alert',
        'aria-live': 'assertive',
        className:
          'w-full bg-amber-50 border-b border-amber-200 px-4 py-2 text-amber-900 text-xs flex items-center justify-between gap-2'
      },
      React.createElement(
        'div',
        { className: 'flex items-center gap-2' },
        React.createElement(AlertTriangle, { className: 'w-4 h-4 text-amber-700 shrink-0' }),
        React.createElement(
          'span',
          null,
          React.createElement('strong', null, 'Cached Schedule Stale:'),
          ' Offline or expired tariff data may not reflect current orders (Schedule: ',
          React.createElement('span', { className: 'font-mono' }, activeScheduleId || 'Unknown'),
          ').'
        )
      ),
      onRetry
        ? React.createElement(
            'button',
            {
              onClick: onRetry,
              className:
                'flex items-center gap-1 bg-amber-100 hover:bg-amber-200 text-amber-900 px-2.5 py-1 rounded text-xs transition-colors'
            },
            React.createElement(RefreshCw, { className: 'w-3 h-3' }),
            React.createElement('span', null, 'Retry')
          )
        : null
    );
  }

  // Case 2: Completely offline with fresh cache
  if (networkCondition === 'OFFLINE' && dataFreshness === 'CACHE_FRESH') {
    return React.createElement(
      'div',
      {
        role: 'status',
        'aria-live': 'polite',
        className:
          'w-full bg-amber-50 border-b border-amber-200 px-4 py-2 text-amber-900 text-xs flex items-center justify-between gap-2'
      },
      React.createElement(
        'div',
        { className: 'flex items-center gap-2' },
        React.createElement(WifiOff, { className: 'w-4 h-4 text-amber-700 shrink-0' }),
        React.createElement(
          'span',
          null,
          React.createElement('strong', null, 'Offline Mode:'),
          ' Using locally cached tariff dataset (Schedule: ',
          React.createElement('span', { className: 'font-mono' }, activeScheduleId || 'Pending'),
          ') — offline data may not reflect recent amendments.'
        )
      ),
      lastSyncedAt
        ? React.createElement(
            'span',
            { className: 'text-amber-800/80 text-[10px] hidden sm:inline' },
            `Last checked: ${new Date(lastSyncedAt).toLocaleDateString()}`
          )
        : null
    );
  }

  // Case 3: Server unreachable but cache fresh
  if (networkCondition === 'UNREACHABLE' && dataFreshness === 'CACHE_FRESH') {
    return React.createElement(
      'div',
      {
        role: 'alert',
        'aria-live': 'assertive',
        className:
          'w-full bg-yellow-50 border-b border-yellow-200 px-4 py-2 text-yellow-900 text-xs flex items-center justify-between gap-2'
      },
      React.createElement(
        'div',
        { className: 'flex items-center gap-2' },
        React.createElement(AlertTriangle, { className: 'w-4 h-4 text-yellow-700 shrink-0' }),
        React.createElement(
          'span',
          null,
          React.createElement('strong', null, 'Sync Unavailable:'),
          ' Using locally cached schedule ',
          React.createElement('span', { className: 'font-mono' }, activeScheduleId || 'Pending'),
          '.'
        )
      ),
      onRetry
        ? React.createElement(
            'button',
            {
              onClick: onRetry,
              className:
                'flex items-center gap-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-900 px-2.5 py-1 rounded text-xs transition-colors'
            },
            React.createElement(RefreshCw, { className: 'w-3 h-3' }),
            React.createElement('span', null, 'Retry')
          )
        : null
    );
  }

  // Case 4: No data at all (neither online nor cached)
  if (dataFreshness === 'NO_DATA') {
    return React.createElement(
      'div',
      {
        role: 'alert',
        'aria-live': 'assertive',
        className:
          'w-full bg-red-50 border-b border-red-200 px-4 py-2 text-red-900 text-xs flex items-center justify-between gap-2'
      },
      React.createElement(
        'div',
        { className: 'flex items-center gap-2' },
        React.createElement(AlertTriangle, { className: 'w-4 h-4 text-red-700 shrink-0' }),
        React.createElement(
          'span',
          null,
          React.createElement('strong', null, 'No Tariff Data:'),
          ' Unable to load tariff schedules. Fares cannot be calculated until connected.'
        )
      ),
      onRetry
        ? React.createElement(
            'button',
            {
              onClick: onRetry,
              className:
                'flex items-center gap-1 bg-red-100 hover:bg-red-200 text-red-900 px-2.5 py-1 rounded text-xs transition-colors'
            },
            React.createElement(RefreshCw, { className: 'w-3 h-3' }),
            React.createElement('span', null, 'Retry')
          )
        : null
    );
  }

  return null;
}
