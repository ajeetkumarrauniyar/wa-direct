# Google Sheet connect karo (sirf ek baar)

1. Computer par <https://sheets.new> kholo. Sheet ka naam rakho, jaise `MG SUPERMART Customers`.
2. Us sheet mein **Extensions → Apps Script** kholo.
3. Wahan jo code likha hai use hata do, aur is folder ki `Code.gs` file ka poora code paste karo. Save karo.
4. **Deploy → New deployment** → gear icon → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. **Deploy** dabao aur apne Google account se permission do. "Google hasn't verified this app" aaye to **Advanced → Go to ... (unsafe)**. Yeh aapki apni script hai.
6. **Web app URL** copy karo. Yeh `/exec` par khatam hota hai.
7. WA Direct app mein sabse neeche **Google Sheet → Connect** dabao, URL paste karo, **Save**.

Dusre phone par bhi save karna ho to wahi URL us phone ke app mein paste karo.

## Sheet mein kya aayega

- **Customers** tab: har customer ki ek row — Name, Phone, Total Visits, First Visit, Last Visit.
- **Visits** tab: har baar WhatsApp kholne par ek nayi row — date, time, naam, number. Yeh poori history hai.
- Ek hi number 5 minute ke andar dobara khola to woh ek hi visit gina jayega (galti se do baar tap).
- Koi visit galat hai to **Visits** tab mein uski row delete kar do. Us customer ka Total Visits agli visit par apne aap theek ho jayega.

## Dhyan rakho

- Yeh URL kisi ko mat do aur code ya GitHub par mat daalo. Jiske paas URL hai woh aapki sheet mein naam add kar sakta hai (dekh nahi sakta).
- URL galti se share ho jaye: **Deploy → Manage deployments → Archive**, phir naya deployment banao.
- `Customers` aur `Visits` tab ka naam aur columns ka order mat badlo. Apne columns right side mein add kar sakte ho.
- `Visits` tab ka chhupa hua `ID` column mat hatao. Isse ek hi entry do baar nahi gini jaati.
- `Code.gs` badlo to **Manage deployments → Edit → New version** karo. URL wahi rahega.
