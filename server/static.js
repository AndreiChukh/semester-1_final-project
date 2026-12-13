import { readFile } from 'node:fs/promises'
import { extname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const distDirectory = fileURLToPath(new URL('../dist/', import.meta.url))

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
}

function sendText(response, status, message) {
  response.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
  })

  response.end(message)
}

export async function serveStatic(request, response, pathname) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD')
    sendText(response, 405, 'Метод не поддерживается')
    return
  }

  let decodedPath

  try {
    decodedPath = decodeURIComponent(pathname)
  } catch {
    sendText(response, 404, 'Файл не найден')
    return
  }

  if (decodedPath.includes('\0') || decodedPath.includes('\\') || decodedPath.includes(':')) {
    sendText(response, 404, 'Файл не найден')
    return
  }

  const requestedPath = decodedPath === '/' ? '/index.html' : decodedPath
  const filePath = resolve(distDirectory, `.${requestedPath}`)
  const relativePath = relative(distDirectory, filePath)

  if (relativePath === '..' || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    sendText(response, 404, 'Файл не найден')
    return
  }

  try {
    const content = await readFile(filePath)

    response.writeHead(200, {
      'Content-Type': contentTypes[extname(filePath)] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
    })

    response.end(request.method === 'HEAD' ? undefined : content)
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR' || error.code === 'EISDIR') {
      if (requestedPath === '/index.html') {
        sendText(response, 503, 'Сайт не собран. Выполните npm run build.')
      } else {
        sendText(response, 404, 'Файл не найден')
      }

      return
    }

    console.error(error)
    sendText(response, 500, 'Не удалось прочитать файл сайта')
  }
}
