# Rodando o siteVendas no seu computador (PowerShell)

Pasta: `C:\Users\debor\Documents\automacao\siteVendas`

## 1. Atualizar o código (sempre que o Claude avisar que entregou algo)
```powershell
cd C:\Users\debor\Documents\automacao\siteVendas
git fetch origin
git pull
```
Se a pasta ainda não tiver `.git`:
```powershell
git clone https://github.com/CaduCondo/siteVendas.git C:\Users\debor\Documents\automacao\siteVendas
cd C:\Users\debor\Documents\automacao\siteVendas
```
Para trabalhar no branch do momento: `git checkout claude/project-thread-hyz93e` (ou `develop` depois do merge).

## 2. Instalar (só na primeira vez)
```powershell
npm install
npx playwright install chromium
```

## 3. Rodar
```powershell
npm start          # abre o site local (veja o endereço no terminal)
npm test           # testes unitários
npm run bdd        # testes BDD (api, web, mobile)
npm run bdd:ver    # interface do Playwright, com botão de play
```

## Observação
Se aparecer o arquivo `repo.bundle` na pasta, pode apagar: foi só o meio usado para trazer o código.
