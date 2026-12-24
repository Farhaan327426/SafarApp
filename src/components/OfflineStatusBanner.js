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

  /**
   * @param {object} opts
   * @param {'alert' | 'status'} opts.role
   * @param {'assertive' | 'polite'} opts.live
   * @param {string} opts.containerClass
   * @param {string} opts.pillClass
   * @param {string} opts.pillText
   * @param {any} opts.icon
   * @param {any} opts.message
   * @param {any} [opts.trailing]
   */
  function renderBanner({ role, live, containerClass, pillClass, pillText, icon, message, trailing }) {
    return React.createElement(
      'div',
      {
        role,
        'aria-live': live,
        className: `w-full border-b px-4 sm:px-6 lg:px-8 py-2 text-xs ${containerClass}`
      },
      React.createElement(
        'div',
        { className: 'max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2' },
        React.createElement(
          'div',
          { className: 'flex items-center gap-2 min-w-0' },
          React.createElement(
            'span',
            { className: `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0 ${pillClass}` },
            icon,
            React.createElement('span', null, pillText)
          ),
          React.createElement('span', { className: 'min-w-0 leading-snug' }, message)
        ),
        trailing || null
      )
    );
  }

  /**
   * @param {string} cls
   */
  function renderRetry(cls) {
    if (!onRetry) return null;
    return React.createElement(
      'button',
      {
        type: 'button',
        onClick: onRetry,
        className: `inline-flex items-center gap-1 min-h-7 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors shrink-0 ${cls}`
      },
      React.createElement(RefreshCw, { className: 'w-3 h-3', 'aria-hidden': true }),
      React.createElement('span', null, 'Retry')
    );
  }

  // Case 1: Stale/expired cached tariff schedule
  if (dataFreshness === 'CACHE_STALE') {
    return renderBanner({
      role: 'alert',
      live: 'assertive',
      containerClass: 'bg-amber-50 border-amber-200 text-amber-900',
      pillClass: 'bg-amber-100 text-amber-900 border border-amber-200',
      pillText: 'Cached Schedule Stale',
      icon: React.createElement(AlertTriangle, { className: 'w-3 h-3 text-amber-700', 'aria-hidden': true }),
      message: React.createElement(
        React.Fragment,
        null,
        'Offline or expired tariff data may not reflect current orders (Schedule: ',
        React.createElement('span', { className: 'font-mono font-semibold' }, activeScheduleId || 'Unknown'),
        ').'
      ),
      trailing: renderRetry('bg-amber-100 hover:bg-amber-200 text-amber-900')
    });
  }

  // Case 2: Completely offline with fresh cache
  if (networkCondition === 'OFFLINE' && dataFreshness === 'CACHE_FRESH') {
    return renderBanner({
      role: 'status',
      live: 'polite',
      containerClass: 'bg-amber-50 border-amber-200 text-amber-900',
      pillClass: 'bg-amber-100 text-amber-900 border border-amber-200',
      pillText: 'Offline Mode',
      icon: React.createElement(WifiOff, { className: 'w-3 h-3 text-amber-700', 'aria-hidden': true }),
      message: React.createElement(
        React.Fragment,
        null,
        'Using locally cached tariff dataset (Schedule: ',
        React.createElement('span', { className: 'font-mono font-semibold' }, activeScheduleId || 'Pending'),
        ') — offline data may not reflect recent amendments.'
      ),
      trailing: lastSyncedAt
        ? React.createElement(
            'span',
            { className: 'text-amber-800/80 text-[10px] hidden sm:inline shrink-0' },
            `Last checked: ${new Date(lastSyncedAt).toLocaleDateString()}`
          )
        : null
    });
  }

  // Case 3: Server unreachable but cache fresh
  if (networkCondition === 'UNREACHABLE' && dataFreshness === 'CACHE_FRESH') {
    return renderBanner({
      role: 'alert',
      live: 'assertive',
      containerClass: 'bg-yellow-50 border-yellow-200 text-yellow-900',
      pillClass: 'bg-yellow-100 text-yellow-900 border border-yellow-200',
      pillText: 'Sync Unavailable',
      icon: React.createElement(AlertTriangle, { className: 'w-3 h-3 text-yellow-700', 'aria-hidden': true }),
      message: React.createElement(
        React.Fragment,
        null,
        'Using locally cached schedule ',
        React.createElement('span', { className: 'font-mono font-semibold' }, activeScheduleId || 'Pending'),
        '.'
      ),
      trailing: renderRetry('bg-yellow-100 hover:bg-yellow-200 text-yellow-900')
    });
  }

  // Case 4: No data at all (neither online nor cached)
  if (dataFreshness === 'NO_DATA') {
    return renderBanner({
      role: 'alert',
      live: 'assertive',
      containerClass: 'bg-red-50 border-red-200 text-red-900',
      pillClass: 'bg-red-100 text-red-900 border border-red-200',
      pillText: 'No Tariff Data',
      icon: React.createElement(AlertTriangle, { className: 'w-3 h-3 text-red-700', 'aria-hidden': true }),
      message: 'Unable to load tariff schedules. Fares cannot be calculated until connected.',
      trailing: renderRetry('bg-red-100 hover:bg-red-200 text-red-900')
    });
  }

  return null;
}
