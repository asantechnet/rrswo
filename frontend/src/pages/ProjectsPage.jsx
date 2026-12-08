import { useEffect, useState } from 'react';
import DataTable from '../components/ui/DataTable';
import Pagination from '../components/ui/Pagination';
import { formatCalendarValue, valueToCalendarParts } from '../components/ui/dateUtils';
import { listPublicProjects } from '../content/projectsApi';
import { projectMessages } from '../dashboard/pages/projectMessages';

export default function ProjectsPage({ locale, status }) {
 const m = projectMessages[locale] || projectMessages.en, dir = locale === 'en' ? 'ltr' : 'rtl';
 const [page, setPage] = useState(1), [attempt, setAttempt] = useState(0), [data, setData] = useState({ data: [], meta: {} }), [loading, setLoading] = useState(true), [error, setError] = useState(false);
 useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) { setLoading(true); setError(false); } }); listPublicProjects({ locale, status, page }, controller.signal).then(result => { if (!controller.signal.aborted) setData(result); }).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); }); return () => controller.abort(); }, [locale, status, page, attempt]);
 const dateCell = ({ row, column }) => { const value = row.original[column.id]; const parts = value && valueToCalendarParts(value, locale, 'date'); return parts ? <time dateTime={value}>{formatCalendarValue(parts, locale, 'date')}</time> : '-'; };
 const columns = [ { accessorKey:'reference', header:m.reference, enableSorting:false, cell:({row}) => <bdi dir="auto" className="font-bold text-brand-primary">{row.original.reference}</bdi> }, { id:'title', header:m.titleField, enableSorting:false, cell:({row}) => <span className="whitespace-normal">{row.original.translation?.title || m.missing}</span> }, { accessorKey:'start_date', header:m.start, enableSorting:false, cell:dateCell }, { accessorKey:'end_date', header:m.end, enableSorting:false, cell:dateCell }, { id:'donor', header:m.donor, enableSorting:false, cell:({row}) => <span className="whitespace-normal">{row.original.translation?.donor || m.missing}</span> } ];
 return <main><section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:py-24"><div className="mx-auto max-w-7xl"><div><DataTable columns={columns} data={data.data} dir={dir} manualPagination isLoading={loading} loadingLabel={m.loading} error={error} errorTitle={m.failed} errorMessage="" onRetry={() => setAttempt(v => v+1)} retryLabel={m.retry} emptyTitle={m.empty} emptyMessage="" tableLabel={m.title} /><Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page-1} pageCount={data.meta?.last_page || 1} onPageChange={index => setPage(index+1)} summary={`${m.page} ${page} ${m.of} ${data.meta?.last_page || 1} - ${data.meta?.total || 0}`} /></div></div></section></main>;
}
