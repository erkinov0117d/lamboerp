import { useState } from 'react'
import { FileCheck2, Sparkles, UploadCloud } from 'lucide-react'
import api, { errorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import useFetch from '../lib/useFetch'
import { date } from '../lib/format'
import { DOCUMENT_KINDS, createInvoice, downloadDocument, fileSize } from '../lib/documents'
import { Badge, Button, Card, Empty, ErrorBox, Field, inputBase, inputCls, Modal, PageHeader, Spinner } from '../components/ui'

/** Invoice yarata oladigan rollar (backend: OrderViewSet.write_roles + rahbariyat). */
const INVOICE_ROLES = ['top_management', 'sales_manager', 'service_master']

function UploadModal({ isTop, role, onClose, onSaved }) {
  const canInvoice = INVOICE_ROLES.includes(role)
  const { data: branches } = useFetch(isTop ? '/v1/branches/' : null)
  const [form, setForm] = useState({ title: '', kind: canInvoice ? 'invoice' : 'contract', order: '', branch: '' })
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const isInvoice = form.kind === 'invoice'

  const MAX = 10 * 1024 * 1024
  const pick = (f) => {
    if (!f) return
    if (f.size > MAX) {
      setError(`Fayl juda katta (${fileSize(f.size)}). Ko'pi bilan 10 MB.`)
      return
    }
    setError('')
    setFile(f)
  }

  // Buyurtma raqamini qo'lda yozish o'rniga — mavjud buyurtmalardan tanlash (rahbar uchun tanlangan filial bo'yicha)
  const { data: orders } = useFetch('/v1/orders/')
  const orderOptions = (orders ?? [])
    .filter((o) => !isTop || !form.branch || String(o.branch) === String(form.branch))
    .filter((o) => !isInvoice || o.status !== 'cancelled') // bekor qilingan buyurtmaga invoice berilmaydi
    .sort((a, b) => b.id - a.id)

  const kinds = Object.entries(DOCUMENT_KINDS).filter(([k]) => k !== 'invoice' || canInvoice)
  const ready = isInvoice ? !!form.order : !!file

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (isInvoice) {
        // Invoice PDF tizimning o'zida buyurtma ma'lumotlaridan yaratiladi, Hujjatlarga saqlanadi va yuklab beriladi
        await createInvoice(form.order)
      } else {
        const body = new FormData()
        body.append('file', file)
        body.append('title', form.title || file.name)
        body.append('kind', form.kind)
        if (form.order) body.append('order', form.order)
        if (isTop) body.append('branch', form.branch)
        await api.post('/v1/documents/', body)
      }
      onSaved()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open title={isInvoice ? 'Invoice yaratish' : 'Hujjat yuklash'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorBox message={error} />
        <Field label="Turi">
          <select className={inputCls} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value, order: '' })}>
            {kinds.map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
          </select>
        </Field>

        {isInvoice ? (
          <div className="flex gap-3 rounded-xl bg-gold-400/10 px-4 py-3 text-sm text-fg-2 ring-1 ring-gold-400/25">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
            <div>
              Fayl kerak emas — invoice PDF tanlangan <b className="text-fg">buyurtma ma'lumotlaridan avtomatik yaratiladi</b>,
              Hujjatlarga saqlanadi va yuklab beriladi.
            </div>
          </div>
        ) : (
          <>
            <div>
              <span className="mb-1.5 block text-sm font-medium text-fg-2">Fayl</span>
              <label
                onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]) }}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition ${
                  drag ? 'border-gold-400 bg-gold-400/10' : 'border-line-strong bg-surface-2 hover:border-gold-500'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-3 text-gold-500">
                  {file ? <FileCheck2 className="h-5 w-5" /> : <UploadCloud className="h-5 w-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-fg">
                    {file ? file.name : 'Faylni tanlang yoki shu yerga tashlang'}
                  </span>
                  <span className="block text-xs text-muted">
                    {file ? fileSize(file.size) : 'PDF, JPG/PNG, Word, Excel, CSV yoki TXT · 10 MB gacha'}
                  </span>
                </span>
                <input type="file" className="sr-only" accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.csv,.txt" onChange={(e) => pick(e.target.files[0])} />
              </label>
            </div>
            <Field label="Nomi">
              <input className={inputCls} value={form.title} onChange={set('title')} placeholder={file?.name ?? 'Masalan: Oldi-sotdi shartnomasi'} />
            </Field>
          </>
        )}

        {isTop && (
          <Field label="Filial">
            <select className={inputCls} required={!isInvoice} value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value, order: '' })}>
              <option value="">{isInvoice ? 'Barcha filiallar' : 'Tanlang...'}</option>
              {branches?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </Field>
        )}

        <Field label={isInvoice ? 'Buyurtma' : "Buyurtmaga bog'lash (ixtiyoriy)"}>
          <select className={inputCls} required={isInvoice} value={form.order} onChange={set('order')}>
            <option value="">{isInvoice ? 'Buyurtmani tanlang...' : "— Bog'lanmagan —"}</option>
            {orderOptions.map((o) => (
              <option key={o.id} value={o.id}>
                #{o.id} — {o.customer_name}
                {o.items?.[0]?.inventory_name ? ` · ${o.items[0].inventory_name}` : ''}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Bekor qilish</Button>
          <Button disabled={busy || !ready}>
            {busy ? (isInvoice ? 'Yaratilmoqda...' : 'Yuklanmoqda...') : isInvoice ? 'Invoice yaratish' : 'Yuklash'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Documents() {
  const { user } = useAuth()
  const isTop = user.role === 'top_management'
  const [filters, setFilters] = useState({ search: '', kind: '' })
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
  const { data, loading, error, reload } = useFetch('/v1/documents/', params)
  const { data: health } = useFetch('/health/')
  const [uploading, setUploading] = useState(false)
  const [actionError, setActionError] = useState('')
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })

  const download = (doc) => downloadDocument(doc).catch((err) => setActionError(errorMessage(err)))
  const remove = async (doc) => {
    if (!confirm(`"${doc.title}" o'chirilsinmi? Fayl bulut omboridan ham o'chiriladi.`)) return
    try {
      await api.delete(`/v1/documents/${doc.id}/`)
      reload()
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  const storage = health?.checks?.storage
  return (
    <>
      <PageHeader
        title="Hujjatlar"
        subtitle={<>Invoice, shartnoma va hisobotlar · Saqlash joyi: <b>{storage?.backend ?? '...'}</b>{storage && !storage.ok && ' (xato!)'}</>}
        actions={<Button variant="gold" onClick={() => setUploading(true)}>+ Hujjat yuklash</Button>}
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <input className={`${inputBase} w-64`} placeholder="Nomi yoki mijoz..." value={filters.search} onChange={setF('search')} />
        <select className={`${inputBase} w-44`} value={filters.kind} onChange={setF('kind')}>
          <option value="">Barcha turlar</option>
          {Object.entries(DOCUMENT_KINDS).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
        </select>
      </div>

      <ErrorBox message={error || actionError} />
      {loading && !data ? <Spinner /> : !data?.length ? (
        <Empty>Hujjatlar yo'q. Buyurtma kartochkasidagi "Invoice" tugmasi yoki "Hujjat yuklash" orqali qo'shing.</Empty>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Hujjat</th>
                <th className="px-4 py-3">Turi</th>
                {isTop && <th className="px-4 py-3">Filial</th>}
                <th className="px-4 py-3">Buyurtma</th>
                <th className="px-4 py-3">Yukladi</th>
                <th className="px-4 py-3 text-right">Hajmi</th>
                <th className="px-4 py-3">Sana</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{d.title}</div>
                    <div className="font-mono text-xs text-muted">{d.filename}</div>
                  </td>
                  <td className="px-4 py-3"><Badge meta={DOCUMENT_KINDS[d.kind]} /></td>
                  {isTop && <td className="px-4 py-3">{d.branch_name}</td>}
                  <td className="px-4 py-3">{d.order ? `#${d.order}` : '—'}</td>
                  <td className="px-4 py-3">{d.uploaded_by_name ?? '—'}</td>
                  <td className="tabular px-4 py-3 text-right">{fileSize(d.size)}</td>
                  <td className="px-4 py-3 text-muted">{date(d.created_at)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button variant="ghost" className="px-2.5 py-1 text-xs" onClick={() => download(d)}>⬇ Yuklab olish</Button>
                      {(isTop || d.uploaded_by === user.id) && (
                        <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => remove(d)}>✕</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {uploading && <UploadModal isTop={isTop} role={user?.role} onClose={() => setUploading(false)} onSaved={() => { setUploading(false); reload() }} />}
    </>
  )
}
