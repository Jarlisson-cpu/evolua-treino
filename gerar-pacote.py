# Gera "evolua-site.zip" só com os arquivos do site, pronto para arrastar no Netlify Drop.
# Uso: python gerar-pacote.py
import os, zipfile
RAIZ = os.path.dirname(os.path.abspath(__file__))
INCLUIR = ['index.html', 'manifest.webmanifest', 'sw.js', '_headers', 'vercel.json', 'css', 'js', 'icons']
destino = os.path.join(RAIZ, 'evolua-site.zip')
with zipfile.ZipFile(destino, 'w', zipfile.ZIP_DEFLATED) as z:
    for item in INCLUIR:
        caminho = os.path.join(RAIZ, item)
        if os.path.isfile(caminho):
            z.write(caminho, item)
        else:
            for pasta, _, arquivos in os.walk(caminho):
                for a in arquivos:
                    completo = os.path.join(pasta, a)
                    z.write(completo, os.path.relpath(completo, RAIZ).replace(os.sep, '/'))
print('Pacote criado:', destino)
