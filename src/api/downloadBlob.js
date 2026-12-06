import apiClient from './axiosClient';

export async function downloadAndSaveFile({ url, fileName, signal }) {
  const response = await apiClient.get(url, { responseType: 'blob', signal });
  const objectUrl = URL.createObjectURL(response.data);
  const downloadLink = document.createElement('a');

  downloadLink.href = objectUrl;
  downloadLink.download = fileName || 'download';
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}
