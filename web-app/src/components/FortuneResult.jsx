import React from 'react';

export default function FortuneResult({ fortune, analysis }) {
  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500">Fortune Reading</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Your cosmic insight</h2>
      </div>
      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
        <p className="whitespace-pre-line">{fortune}</p>
      </div>
      {analysis && (
        <div className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-600">
          <p className="font-medium text-slate-900">Visual analysis</p>
          <p className="mt-2">{typeof analysis === 'string' ? analysis : JSON.stringify(analysis)}</p>
        </div>
      )}
    </div>
  );
}
