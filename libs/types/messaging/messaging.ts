import { MessageChannelName, MessageDeliveryStatus, MessageEvent } from '../../enums/messaging.enum';

/** One booking text as the admin sees it (the phone number is masked by the server). */
export interface MessageDelivery {
	id: string;
	event: MessageEvent;
	refId: string;
	recipientId: string;
	recipientNick?: string | null;
	templateKey: string;
	phoneMasked: string;
	channel?: MessageChannelName | null;
	status: MessageDeliveryStatus;
	attempts: number;
	retryable: boolean;
	nextAttemptAt?: Date | null;
	lastError?: string | null;
	sentAt?: Date | null;
	deliveredAt?: Date | null;
	createdAt: Date;
}

export interface MessageDeliveryStatusCount {
	status: MessageDeliveryStatus;
	count: number;
}

export interface MessageDeliveries {
	list: MessageDelivery[];
	total: number;
	statusCounter: MessageDeliveryStatusCount[];
}

export interface MessageDeliveriesInquiry {
	page: number;
	limit: number;
	status?: MessageDeliveryStatus;
	event?: MessageEvent;
}
