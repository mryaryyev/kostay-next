import React from 'react';
import { Chip, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import Moment from 'react-moment';
import { MessageDelivery } from '../../../types/messaging/messaging';
import { MessageChannelName, MessageDeliveryStatus, MessageEvent } from '../../../enums/messaging.enum';

interface MessageListProps {
	messages: MessageDelivery[];
}

const columns = ['CREATED', 'EVENT', 'RECIPIENT', 'CHANNEL', 'STATUS', 'TRIES', 'DETAIL'];

const statusColors: Record<MessageDeliveryStatus, 'success' | 'info' | 'default' | 'warning' | 'error'> = {
	[MessageDeliveryStatus.DELIVERED]: 'success',
	[MessageDeliveryStatus.SENT]: 'info',
	[MessageDeliveryStatus.PENDING]: 'warning',
	[MessageDeliveryStatus.FAILED]: 'error',
};

const eventLabels: Record<MessageEvent, string> = {
	[MessageEvent.BOOKING_CONFIRMED]: 'Booking confirmed',
	[MessageEvent.BOOKING_CANCELLED]: 'Booking cancelled',
};

const channelLabels: Record<MessageChannelName, string> = {
	[MessageChannelName.SMS]: 'SMS',
	[MessageChannelName.ALIMTALK]: 'KakaoTalk',
};

// BOOKING_CONFIRMED_GUEST → Guest
const roleOf = (templateKey: string) => (templateKey.endsWith('_HOST') ? 'Host' : 'Guest');

/** What happened last: when it arrived, when it was handed over, the next try, or why it failed. */
const Detail = ({ message }: { message: MessageDelivery }) => {
	if (message.status === MessageDeliveryStatus.DELIVERED && message.deliveredAt)
		return (
			<>
				Received <Moment format={'MM.DD HH:mm'}>{message.deliveredAt}</Moment>
			</>
		);
	if (message.status === MessageDeliveryStatus.SENT && message.sentAt)
		return (
			<>
				Sent <Moment format={'MM.DD HH:mm'}>{message.sentAt}</Moment>, waiting for the carrier
			</>
		);
	return (
		<Stack>
			{message.lastError && (
				<Typography variant={'caption'} className={'msg-error'} title={message.lastError}>
					{message.lastError}
				</Typography>
			)}
			<Typography variant={'caption'} color={'text.secondary'}>
				{message.nextAttemptAt ? (
					<>
						Next try <Moment format={'HH:mm'}>{message.nextAttemptAt}</Moment>
					</>
				) : message.status === MessageDeliveryStatus.FAILED ? (
					'No more tries'
				) : null}
			</Typography>
		</Stack>
	);
};

/** Admin messages table: one row per booking text (PostgreSQL), nick from MongoDB. */
export const MessageList = ({ messages }: MessageListProps) => {
	return (
		<Stack>
			<TableContainer>
				<Table sx={{ minWidth: 960 }} aria-label={'Booking text messages'}>
					<TableHead>
						<TableRow>
							{columns.map((column) => (
								<TableCell key={column} align={'left'}>
									{column}
								</TableCell>
							))}
						</TableRow>
					</TableHead>
					<TableBody>
						{messages.length === 0 && (
							<TableRow>
								<TableCell align="center" colSpan={columns.length}>
									<span className={'no-data'}>No messages match these filters</span>
								</TableCell>
							</TableRow>
						)}

						{messages.map((message) => (
							<TableRow hover key={message.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
								<TableCell align="left" sx={{ whiteSpace: 'nowrap' }}>
									<Moment format={'YYYY.MM.DD HH:mm'}>{message.createdAt}</Moment>
								</TableCell>
								<TableCell align="left" sx={{ whiteSpace: 'nowrap' }}>
									{eventLabels[message.event] ?? message.event}
									<Typography variant={'caption'} color={'text.secondary'} component={'p'}>
										Booking #{message.refId.slice(0, 8)}
									</Typography>
								</TableCell>
								<TableCell align="left">
									{message.recipientNick ?? 'Removed member'}
									<Typography
										variant={'caption'}
										color={'text.secondary'}
										component={'p'}
										sx={{ whiteSpace: 'nowrap' }}
									>
										{roleOf(message.templateKey)} · {message.phoneMasked}
									</Typography>
								</TableCell>
								<TableCell align="left">{message.channel ? channelLabels[message.channel] : '—'}</TableCell>
								<TableCell align="left">
									<Chip size={'small'} color={statusColors[message.status]} label={message.status} />
								</TableCell>
								<TableCell align="left">{message.attempts}</TableCell>
								<TableCell align="left" sx={{ maxWidth: 280 }}>
									<Detail message={message} />
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>
		</Stack>
	);
};
