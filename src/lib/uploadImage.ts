import { auth } from './firebase';

interface UploadOptions {
  folder?: string;
  filename?: string;
}

export async function uploadImage(
  file: File,
  options: UploadOptions = {}
): Promise<string> {
  if (!file) throw new Error('Nenhum arquivo fornecido.');
  if (!file.type.startsWith('image/')) throw new Error('Arquivo não é imagem.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Imagem maior que 5MB.');

  const user = auth.currentUser;
  if (!user) throw new Error('Faça login para enviar imagens.');

  const base64 = await fileToBase64(file);

  const token = await user.getIdToken();
  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      base64Data: base64,
      folder: options.folder || 'egregora-uploads',
      filename: options.filename || file.name.replace(/\.[^.]+$/, ''),
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error || 'Falha no upload.');
  }

  const data = await response.json();
  if (!data.success || !data.url) {
    throw new Error('URL de retorno inválida.');
  }

  return data.url;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Erro ao ler arquivo.'));
    reader.readAsDataURL(file);
  });
}
