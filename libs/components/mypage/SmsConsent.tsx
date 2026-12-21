import React, { useState } from 'react';
import { useMutation, useReactiveVar } from '@apollo/client';
import { Switch } from '@mui/material';
import SmsOutlinedIcon from '@mui/icons-material/SmsOutlined';
import moment from 'moment';
import { userVar } from '../../../apollo/store';
import { UPDATE_MEMBER } from '../../../apollo/user/mutation';
import { updateStorage, updateUserInfo } from '../../auth';
import { Messages } from '../../config';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../sweetAlert';

// Booking texts setting: saved as soon as it is switched.
const SmsConsent = () => {
	const user = useReactiveVar(userVar);
	const [saving, setSaving] = useState(false);

	/** APOLLO REQUESTS **/
	const [updateMember] = useMutation(UPDATE_MEMBER);

	/** HANDLERS **/
	const consentHandler = async (checked: boolean) => {
		try {
			if (!user._id) throw new Error(Messages.error2);
			setSaving(true);
			const result = await updateMember({ variables: { input: { _id: user._id, memberSmsConsent: checked } } });
			// The member is read from the token, so store the new one
			const jwtToken = result.data.updateMember?.accessToken;
			await updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
			await sweetMixinSuccessAlert(checked ? 'Booking texts turned on' : 'Booking texts turned off');
		} catch (err: any) {
			sweetErrorHandling(err).then();
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="sx-consent-row">
			<span className="sx-consent-icon">
				<SmsOutlinedIcon aria-hidden="true" />
			</span>
			<div className="sx-consent-copy">
				<strong id="sms-consent-label">Booking texts (SMS)</strong>
				<p>
					We text {user.memberPhone || 'your phone'} when a booking is confirmed or cancelled. Nothing else.
				</p>
				{user.memberSmsConsentAt && (
					<small>
						{user.memberSmsConsent ? 'Turned on' : 'Turned off'}{' '}
						{moment(user.memberSmsConsentAt).format('YYYY.MM.DD HH:mm')}
					</small>
				)}
			</div>
			<Switch
				checked={!!user.memberSmsConsent}
				disabled={saving || !user._id}
				onChange={(e) => consentHandler(e.target.checked)}
				inputProps={{ 'aria-labelledby': 'sms-consent-label' }}
			/>
		</div>
	);
};

export default SmsConsent;
