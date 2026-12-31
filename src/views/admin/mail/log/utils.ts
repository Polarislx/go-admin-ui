import { sendStatusOptions } from './data';

export function getSendStatusLabel(status?: number): string {
  return (
    sendStatusOptions.find((item) => item.value === Number(status))?.label ??
    `未知（${status ?? '-'}）`
  );
}

export function getSendStatusColor(status?: number): string {
  switch (Number(status)) {
    case 0: {
      return 'orange';
    }
    case 5: {
      return 'processing';
    }
    case 10: {
      return 'green';
    }
    case 20: {
      return 'red';
    }
    default: {
      return 'default';
    }
  }
}

export function formatRecipients(recipients?: string[]): string {
  return recipients?.length ? recipients.join('、') : '-';
}
