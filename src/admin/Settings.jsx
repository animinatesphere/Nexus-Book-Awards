import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Copy, Check } from 'lucide-react';
import { api, formatMoney } from '../lib/api';
import { Card, PageTitle, Spinner, ErrorNote, input, btn } from './ui';

// Prices are typed in whole currency (53.40, 20000) and stored in cents / kobo.
const toMinor = (v) => Math.round(Number(String(v).replace(/[^0-9.]/g, '')) * 100);
const fromMinor = (n) => (n ? String(n / 100) : '');

export default function Settings() {
  const [data, setData] = useState(null);
  const [usd, setUsd] = useState('');
  const [ngn, setNgn] = useState('');
  const [ngnOn, setNgnOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [copied, setCopied] = useState(false);

  const load = () =>
    api('/admin/settings')
      .then((d) => {
        setData(d);
        setUsd(fromMinor(d.pricing.usdCents));
        setNgn(fromMinor(d.pricing.ngnKobo));
        setNgnOn(Boolean(d.pricing.ngnKobo));
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  if (error && !data) return <ErrorNote error={error} />;
  if (!data) return <Spinner />;

  const { payments } = data;
  const usdMinor = toMinor(usd);
  const ngnMinor = ngnOn ? toMinor(ngn) : null;

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!usdMinor || usdMinor < 100) return setError('Enter a USD price of at least $1.');
    if (ngnOn && (!ngnMinor || ngnMinor < 10000)) return setError('Enter a naira price of at least ₦100, or switch naira payments off.');
    setSaving(true);
    try {
      await api('/admin/settings/pricing', { method: 'PUT', body: { usdCents: usdMinor, ngnKobo: ngnMinor } });
      setFlash('Prices saved. The website shows the new prices within a minute.');
      setTimeout(() => setFlash(''), 5000);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const copyWebhook = (url) => {
    navigator.clipboard?.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageTitle eyebrow="Settings" title="Entry prices & payments" />

      {flash && (
        <p className="flex items-center gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 hero-in">
          <CheckCircle2 className="w-4 h-4" /> {flash}
        </p>
      )}
      <ErrorNote error={error} />

      <Card title="Price per category entry">
        <form onSubmit={save} className="space-y-6">
          <div>
            <label htmlFor="usd" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
              International authors (US dollars)
            </label>
            <div className="flex items-center gap-2 max-w-xs">
              <span className="text-lg font-semibold text-gray-500">$</span>
              <input id="usd" inputMode="decimal" value={usd} onChange={(e) => setUsd(e.target.value)} className={input} placeholder="53.40" />
            </div>
            <p className="text-xs text-gray-500 mt-1">Shown to everyone outside Nigeria. Paid {payments.flutterwave ? 'online through Flutterwave' : 'manually (Flutterwave is not connected yet)'}.</p>
          </div>

          <div className="rounded-xl border border-gray-200 p-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={ngnOn} onChange={(e) => setNgnOn(e.target.checked)} className="w-4 h-4" />
              <span className="text-sm font-semibold text-[#0B1C2D]">Offer a naira price to authors based in Nigeria (paid with Paystack)</span>
            </label>
            {ngnOn && (
              <div>
                <label htmlFor="ngn" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Authors in Nigeria (naira)
                </label>
                <div className="flex items-center gap-2 max-w-xs">
                  <span className="text-lg font-semibold text-gray-500">₦</span>
                  <input id="ngn" inputMode="decimal" value={ngn} onChange={(e) => setNgn(e.target.value)} className={input} placeholder="20000" />
                </div>
              </div>
            )}
            {ngnOn && !payments.paystack && (
              <p className="flex items-start gap-2 text-xs text-amber-900 bg-amber-50 rounded-lg px-3 py-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Paystack isn’t connected yet (PAYSTACK_SECRET_KEY is missing on the server), so authors still see the dollar price until it is.
              </p>
            )}
          </div>

          <div className="rounded-xl bg-[#FAF8F4] px-4 py-3 text-sm text-gray-700">
            <span className="font-semibold text-[#0B1C2D]">Preview:</span>{' '}
            {usdMinor ? formatMoney(usdMinor, 'USD') : '—'} per category
            {ngnOn && ngnMinor ? <> · {formatMoney(ngnMinor, 'NGN')} per category for authors in Nigeria</> : null}
          </div>

          <button type="submit" disabled={saving} className={`${btn.primary} px-6 py-3`}>
            {saving ? 'Saving…' : 'Save prices'}
          </button>
          <p className="text-xs text-gray-500">New prices apply to new entries. Entries already submitted keep the price they were charged.</p>
        </form>
      </Card>

      <Card title="Payment connections">
        <ul className="space-y-3 text-sm">
          <li className="flex items-center justify-between gap-4">
            <span>Paystack (naira)</span>
            <Status ok={payments.paystack} />
          </li>
          <li className="flex items-center justify-between gap-4">
            <span>Flutterwave (US dollars)</span>
            <Status ok={payments.flutterwave} />
          </li>
        </ul>
        <div className="mt-5 pt-4 border-t border-gray-100">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Paystack webhook URL</p>
          <p className="text-xs text-gray-500 mb-2">Paste this in Paystack → Settings → API Keys &amp; Webhooks → Live Webhook URL, so payments are confirmed even if an author closes the page early.</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 min-w-0 truncate text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">{payments.paystackWebhookUrl}</code>
            <button type="button" onClick={() => copyWebhook(payments.paystackWebhookUrl)} className={btn.ghost}>
              {copied === payments.paystackWebhookUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied === payments.paystackWebhookUrl ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-gray-100">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Flutterwave webhook URL</p>
          <p className="text-xs text-gray-500 mb-2">
            Paste this in Flutterwave → Settings → Webhooks, and set a secret hash there. Save the same secret hash as
            <code className="mx-1">FLW_WEBHOOK_HASH</code> in Vercel.{' '}
            {payments.flutterwaveWebhookHash
              ? <span className="text-emerald-700 font-semibold">Secret hash is set.</span>
              : <span className="text-amber-700 font-semibold">Secret hash not set yet.</span>}
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 min-w-0 truncate text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">{payments.flutterwaveWebhookUrl}</code>
            <button type="button" onClick={() => copyWebhook(payments.flutterwaveWebhookUrl)} className={btn.ghost}>
              {copied === payments.flutterwaveWebhookUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied === payments.flutterwaveWebhookUrl ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Status({ ok }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
      <CheckCircle2 className="w-3.5 h-3.5" /> Connected
    </span>
  ) : (
    <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">Not connected</span>
  );
}
