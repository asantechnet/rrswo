import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Pencil, SlidersHorizontal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import FilterBar from '../../components/ui/FilterBar';
import SearchField from '../../components/ui/SearchField';
import DropdownSelect from '../../components/ui/DropdownSelect';
import Field from '../../components/ui/Field';
import Pagination from '../../components/ui/Pagination';
import FilterPopover from '../../components/ui/FilterPopover';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';
import Skeleton from '../../components/ui/Skeleton';
import Tooltip from '../../components/ui/Tooltip';
import { deleteProject, listProjects } from '../../content/projectsApi';
import { localizedPath } from '../../lib/localizedPath';
import EditorPage from '../components/editor/EditorPage';
import { projectMessages } from './projectMessages';
import { blogMessages } from '../blog/blogMessages';

function shortenedText(value, limit) {
 const words = value.trim().split(/\s+/);
 return words.length > limit ? `${words.slice(0, limit).join(' ')}…` : value;
}

function ProjectText({ value, limit }) {
 const shortened = shortenedText(value, limit);
 if (shortened === value) return value;
 return <Tooltip content={value}><span tabIndex={0} aria-label={value} className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary">{shortened}</span></Tooltip>;
}

export default function ProjectListPage({ locale, isSkeleton = false }) {
 const m = projectMessages[locale] || projectMessages.en, dir = locale === 'en' ? 'ltr' : 'rtl', navigate = useNavigate();
 const filters = blogMessages[locale] || blogMessages.en;
 const [search, setSearch] = useState(''), [status, setStatus] = useState('all'), [publication, setPublication] = useState('all'), [page, setPage] = useState(1), [result, setResult] = useState({ data: [], meta: {} }), [loading, setLoading] = useState(true), [error, setError] = useState(false), [selected, setSelected] = useState(null), [deleting, setDeleting] = useState(false);
 const [filterOpen, setFilterOpen] = useState(false);
 const [pending, setPending] = useState({ status: 'all', publication: 'all' });
 const load = useCallback(async signal => { setLoading(true); setError(false); try { const data = await listProjects({ search, page, project_status: status === 'all' ? undefined : status, publication_status: publication === 'all' ? undefined : publication }, signal); if (!signal?.aborted) setResult(data); } catch { if (!signal?.aborted) setError(true); } finally { if (!signal?.aborted) setLoading(false); } }, [search, page, status, publication]);
 useEffect(() => { if (isSkeleton) return undefined; const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load, isSkeleton]);
 async function remove() { setDeleting(true); try { await deleteProject(selected.id); setSelected(null); toast.success(m.deleted); if (result.data.length === 1 && page > 1) setPage(page - 1); else await load(); } catch { toast.error(m.deleteFailed); } finally { setDeleting(false); } }
 const columns = [
  { accessorKey:'reference', header:m.reference, enableSorting:false, cell:({row}) => { const reference = row.original.reference; const characters = Array.from(reference); const shortReference = characters.length > 20 ? `${characters.slice(0, 20).join('')}…` : reference; return <Tooltip content={reference}><Link aria-label={reference} className="inline-block max-w-48 truncate align-middle font-bold text-brand-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" to={localizedPath(locale, `dashboard/projects/${row.original.id}/edit`)}><bdi dir="auto">{shortReference}</bdi></Link></Tooltip>; } },
  { id:'title', header:m.titleField, enableSorting:false, cell:({row}) => { const value = row.original.translations?.[locale]?.title; return value ? <ProjectText value={value} limit={3} /> : m.missing; } },
  { id:'donor', header:m.donor, enableSorting:false, cell:({row}) => { const value = row.original.translations?.[locale]?.donor; return value ? <ProjectText value={value} limit={2} /> : m.missing; } },
  { id:'project_status', header:m.projectStatus, enableSorting:false, cell:({row}) => <Badge variant={row.original.project_status === 'ongoing' ? 'success' : 'default'}>{m[row.original.project_status]}</Badge> },
  { id:'publication_status', header:m.publication, enableSorting:false, cell:({row}) => <Badge variant={row.original.publication_status === 'published' ? 'success' : 'default'}>{m[row.original.publication_status]}</Badge> },
  { id:'actions', header:m.actions, enableSorting:false, meta:{ align:'end', loadingVariant:'actions' }, cell:({row}) => <div className="flex justify-end gap-2"><Link aria-label={m.edit} className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-brand-primary hover:bg-brand-secondary/10" to={localizedPath(locale, `dashboard/projects/${row.original.id}/edit`)}><Pencil className="size-4" aria-hidden="true" /></Link><Button aria-label={m.delete} variant="unstyled" size="none" className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-red-700 hover:bg-red-50" onClick={() => setSelected(row.original)}><Trash2 className="size-4" aria-hidden="true" /></Button></div> }
 ];
 const hasFilters = Boolean(search || status !== 'all' || publication !== 'all');
 return <EditorPage title={m.title} description={m.description} actions={isSkeleton ? <Skeleton className="h-10 w-28" /> : <Button onClick={() => navigate(localizedPath(locale,'dashboard/projects/new'))}>{m.create}</Button>}>
  <FilterBar dir={dir} label={filters.filters}>
   {isSkeleton ? <><Skeleton className="h-10 min-w-0 flex-1" /><Skeleton className="h-10 w-10 md:w-24" /></> : <>
    <SearchField className="min-w-0 flex-1" label={m.search} placeholder={m.search} clearLabel={m.clear} maxLength={100} value={search} dir={dir} onChange={e => { setSearch(e.target.value); setPage(1); }} onClear={() => { setSearch(''); setPage(1); }} />
    <FilterPopover hideTitle dir={dir} title={filters.filters} open={filterOpen} onOpenChange={open => { if (open) setPending({ status, publication }); setFilterOpen(open); }} activeFilterCount={Number(status !== 'all') + Number(publication !== 'all')} activeFiltersLabel={filters.activeFilters} clearLabel={filters.resetFilters} applyLabel={filters.applyFilters} onClear={() => { if (status === 'all' && publication === 'all' && page === 1) void load(); setPending({ status: 'all', publication: 'all' }); setStatus('all'); setPublication('all'); setPage(1); setFilterOpen(false); }} onApply={() => { setStatus(pending.status); setPublication(pending.publication); setPage(1); }} trigger={<Button aria-label={filters.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{filters.filters}</span></Button>}>
     <Field label={m.projectStatus}><DropdownSelect dir={dir} value={pending.status} onValueChange={value => setPending(current => ({ ...current, status: value }))} options={['all','ongoing','completed'].map(value => ({ value, label:m[value] }))} /></Field>
     <Field label={m.publication}><DropdownSelect dir={dir} value={pending.publication} onValueChange={value => setPending(current => ({ ...current, publication: value }))} options={['all','draft','published'].map(value => ({ value, label:m[value] }))} /></Field>
    </FilterPopover>
   </>}
  </FilterBar>
  <DataTable columns={columns} data={result.data} dir={dir} manualPagination isLoading={loading} loadingLabel={m.loading} error={error} errorTitle={m.failed} errorMessage="" onRetry={() => void load()} retryLabel={m.retry} emptyTitle={m.empty} emptyMessage={hasFilters ? filters.noResultsDescription : m.emptyDescription} emptyAction={<Button onClick={() => navigate(localizedPath(locale, 'dashboard/projects/new'))}>{m.create}</Button>} tableLabel={m.title} />
  {isSkeleton ? <div className="mt-5 flex items-center justify-between gap-3" dir={dir}><Skeleton className="h-4 w-28" /><div className="ms-auto flex gap-2"><Skeleton className="size-9" /><Skeleton className="size-9" /></div></div> : <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page-1} pageCount={result.meta?.last_page || 1} onPageChange={index => setPage(index+1)} summary={`${m.page} ${page} ${m.of} ${result.meta?.last_page || 1} - ${result.meta?.total || 0}`} />}
  <ConfirmationDialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }} title={m.deleteTitle} description={m.deleteDescription} cancelLabel={m.cancel} confirmLabel={m.delete} confirmVariant="destructive" isPending={deleting} pendingLabel={m.deleting} onConfirm={() => void remove()} dir={dir} />
 </EditorPage>;
}
