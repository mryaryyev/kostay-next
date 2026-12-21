export enum MessageEvent {
	BOOKING_CONFIRMED = 'BOOKING_CONFIRMED',
	BOOKING_CANCELLED = 'BOOKING_CANCELLED',
}

export enum MessageChannelName {
	ALIMTALK = 'ALIMTALK',
	SMS = 'SMS',
}

/** SENT: the provider accepted it. DELIVERED: the phone received it. */
export enum MessageDeliveryStatus {
	PENDING = 'PENDING',
	SENT = 'SENT',
	DELIVERED = 'DELIVERED',
	FAILED = 'FAILED',
}
