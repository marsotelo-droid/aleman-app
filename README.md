# Deutsch Lernen 🇩🇪

Aplicación para aprender alemán usando tu vocabulario de Notion.

## Juego actual: Artikel-Spiel

Practica der/die/das con las palabras que tienes en tu base de datos de Notion.

## Despliegue rápido en Vercel

### 1. Sube el código a GitHub

```bash
# Inicializa el repositorio
git init
git add .
git commit -m "Initial commit"

# Crea un repo en GitHub y conéctalo
git remote add origin https://github.com/TU_USUARIO/aleman-app.git
git branch -M main
git push -u origin main
```

### 2. Despliega en Vercel

1. Ve a [vercel.com](https://vercel.com) y logueate con GitHub
2. Click en "Add New Project"
3. Importa tu repositorio `aleman-app`
4. En "Environment Variables", agrega:

```
NOTION_TOKEN = tu_token_aqui
NOTION_VOCABULARY_DB = tu_database_id_aqui
NOTION_GRAMMAR_DB = tu_database_id_aqui
```

5. Click en "Deploy"

¡Listo! Tu app estará en `tu-proyecto.vercel.app`

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Estructura de Notion

### Base de datos: Vocabulario
- Wort (título)
- Artikel (select: der, die, das)
- Plural (texto)
- Español (texto)
- Beispiel (texto)
- Kategorie (select)

### Base de datos: Grammatik
- Regel (título)
- Erklärung (texto)
- Beispiele (texto)
- Woche (número)

## Próximos pasos

- [ ] Juego de plurales
- [ ] Juego de traducción
- [ ] Juego de ordenar oraciones
- [ ] Agente conversacional con IA
- [ ] Sistema de repetición espaciada
