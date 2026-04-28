const fs = require('fs');
const path = require('path');

const pages = ['premium', 'appearance', 'notifications', 'language', 'currency', 'memory', 'about'];
const basePath = 'c:\\WishlistKu\\ionic\\WishlistKu\\src\\app';

pages.forEach(page => {
  // Update TS file
  const tsPath = path.join(basePath, page, `${page}.page.ts`);
  let tsContent = fs.readFileSync(tsPath, 'utf8');
  tsContent = tsContent.replace(
    /styleUrls: \['.\/.*\.page\.scss'\],/g,
    match => `${match}\n  standalone: false,`
  );
  fs.writeFileSync(tsPath, tsContent);

  // Update HTML file
  const htmlPath = path.join(basePath, page, `${page}.page.html`);
  const titleStr = page.charAt(0).toUpperCase() + page.slice(1);
  const htmlContent = `<ion-header class="ion-no-border">
  <ion-toolbar>
    <ion-buttons slot="start">
      <ion-back-button defaultHref="/tabs/settings" text="Kembali" icon="chevron-back-outline"></ion-back-button>
    </ion-buttons>
    <ion-title>${titleStr}</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true" class="ion-padding">
  <h1>${titleStr}</h1>
</ion-content>
`;
  fs.writeFileSync(htmlPath, htmlContent);
  console.log(`Updated ${page}`);
});
