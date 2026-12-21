import React, { useState } from 'react';
import type { NextPage } from 'next';
import { Box, Divider, List, ListItem, MenuItem, Stack, TextField } from '@mui/material';
import TablePagination from '@mui/material/TablePagination';
import { TabContext } from '@mui/lab';
import { useQuery } from '@apollo/client';
import AdminPageHeader from '../../../libs/components/admin/AdminPageHeader';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { MessageList } from '../../../libs/components/admin/messages/MessageList';
import { GET_MESSAGE_DELIVERIES_BY_ADMIN } from '../../../apollo/admin/query';
import { MessageDeliveryStatus, MessageEvent } from '../../../libs/enums/messaging.enum';
import { MessageDeliveries, MessageDeliveriesInquiry } from '../../../libs/types/messaging/messaging';

const statusTabs: { key: MessageDeliveryStatus | 'ALL'; label: string }[] = [
	{ key: 'ALL', label: 'All' },
	{ key: MessageDeliveryStatus.DELIVERED, label: 'Delivered' },
	{ key: MessageDeliveryStatus.SENT, label: 'Sent' },
	{ key: MessageDeliveryStatus.FAILED, label: 'Failed' },
	{ key: MessageDeliveryStatus.PENDING, label: 'Sending' },
];

/** Admin → Messages: every booking text (SMS / KakaoTalk), whether it arrived, and why not. */
const AdminMessages: NextPage = () => {
	const [inquiry, setInquiry] = useState<MessageDeliveriesInquiry>({ page: 1, limit: 20 });

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_MESSAGE_DELIVERIES_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: inquiry },
		notifyOnNetworkStatusChange: true,
	});

	const result: MessageDeliveries | undefined = data?.getMessageDeliveriesByAdmin;
	const counts = result?.statusCounter ?? [];
	const countOf = (key: MessageDeliveryStatus | 'ALL') =>
		key === 'ALL'
			? counts.reduce((sum, item) => sum + item.count, 0)
			: counts.find((item) => item.status === key)?.count ?? 0;
	const activeTab = inquiry.status ?? 'ALL';

	/** HANDLERS **/
	const update = (patch: Partial<MessageDeliveriesInquiry>) => setInquiry({ ...inquiry, page: 1, ...patch });

	const total = countOf('ALL');
	const delivered = countOf(MessageDeliveryStatus.DELIVERED);
	const summary = [
		{ label: 'Messages', value: String(total) },
		// share of all messages that the carrier confirmed on the phone
		{ label: 'Delivered', value: total ? `${Math.round((delivered / total) * 100)}%` : '—' },
		{ label: 'Waiting for carrier', value: String(countOf(MessageDeliveryStatus.SENT)) },
		{ label: 'Failed', value: String(countOf(MessageDeliveryStatus.FAILED)) },
	];

	return (
		<Box component={'div'} className={'content'}>
			<AdminPageHeader title={'Messages'} subtitle={'Booking texts and whether they arrived'} />

			<Stack direction={'row'} gap={2} sx={{ mb: 3 }} className={'admin-summary'}>
				{summary.map((item) => (
					<Box component={'div'} key={item.label} className={'admin-summary-card'}>
						<span>{item.label}</span>
						<strong>{item.value}</strong>
					</Box>
				))}
			</Stack>

			<Box component={'div'} className={'table-wrap'}>
				<Box component={'div'} sx={{ width: '100%', typography: 'body1' }}>
					<TabContext value={activeTab}>
						<Box component={'div'}>
							<List className={'tab-menu'}>
								{statusTabs.map((tab) => (
									<ListItem
										key={tab.key}
										onClick={() => update({ status: tab.key === 'ALL' ? undefined : tab.key })}
										className={activeTab === tab.key ? 'li on' : 'li'}
									>
										{tab.label} ({countOf(tab.key)})
									</ListItem>
								))}
							</List>
							<Divider />
							<Stack className={'search-area'} direction={'row'} gap={2} sx={{ m: '24px' }}>
								<TextField
									select
									size={'small'}
									label={'Event'}
									sx={{ width: 240, maxWidth: '100%' }}
									value={inquiry.event ?? 'ALL'}
									onChange={(e) =>
										update({ event: e.target.value === 'ALL' ? undefined : (e.target.value as MessageEvent) })
									}
								>
									<MenuItem value={'ALL'}>All events</MenuItem>
									<MenuItem value={MessageEvent.BOOKING_CONFIRMED}>Booking confirmed</MenuItem>
									<MenuItem value={MessageEvent.BOOKING_CANCELLED}>Booking cancelled</MenuItem>
								</TextField>
							</Stack>
							<Divider />
						</Box>
						<MessageList messages={result?.list ?? []} />
						<TablePagination
							rowsPerPageOptions={[20, 50, 100]}
							component="div"
							count={result?.total ?? 0}
							rowsPerPage={inquiry.limit}
							page={inquiry.page - 1}
							onPageChange={(_: unknown, page: number) => setInquiry({ ...inquiry, page: page + 1 })}
							onRowsPerPageChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setInquiry({ ...inquiry, page: 1, limit: parseInt(e.target.value, 10) })
							}
						/>
					</TabContext>
				</Box>
			</Box>
		</Box>
	);
};

export default withAdminLayout(AdminMessages);
