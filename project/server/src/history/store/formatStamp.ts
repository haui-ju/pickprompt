const pad = (value: number) => String(value).padStart(2, '0');

export const folderStamp = (timestamp: number) => {
  const moment = new Date(timestamp);
  const date = `${moment.getFullYear()}${pad(moment.getMonth() + 1)}${pad(moment.getDate())}`;
  return `${date}-${pad(moment.getHours())}${pad(moment.getMinutes())}`;
};

export const formatStamp = (timestamp: number) => {
  const moment = new Date(timestamp);
  const date = `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`;
  const time = `${pad(moment.getHours())}:${pad(moment.getMinutes())}:${pad(moment.getSeconds())}`;
  return { date, time };
};
