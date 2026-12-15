import { formatStamp } from './formatStamp';

export const folderStamp = (timestamp: number) => {
  const { date, time } = formatStamp(timestamp);
  return `${date.replaceAll('-', '')}-${time.slice(0, 5).replace(':', '')}`;
};
