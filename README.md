# Rajnandgaon Price Board

Price board and order platform for rice mill byproducts (rice bran, husk, nakki, bhusi) in Rajnandgaon, Chhattisgarh.

**Live app:** https://murlikhandelwal.github.io/rice-byproduct-price-board/

## What it does
- Traders and brokers register with GST, loading/unloading address and default order validity.
- Every user can post buy or sell quotes. Each commodity tab ranks the best buyer (highest) and best seller (lowest) first.
- Accept a quote, choose a broker, set quantity, and send an order. The other party accepts or rejects.
- On acceptance, a prefilled trade summary can be shared by WhatsApp or email.
- Admin sees all registered users and their activity.

## Demo logins (sample data only)
| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Buyer/seller (Kamal Solvent) | `kamal` | `kamal123` |
| Buyer/seller (Jayshree Solvent) | `jayshree` | `jay123` |
| Buyer/seller (Abis Exports) | `abis` | `abis123` |
| Miller (Suresh Rice Mill) | `suresh` | `suresh123` |
| Trader (Ramesh Traders) | `ramesh` | `ramesh123` |
| Broker (Vijay Dalal) | `vijay` | `vijay123` |
| Broker (Rakesh Commission Agent) | `rakesh` | `rakesh123` |

## Important limitation (prototype)
Data is stored in each visitor's own browser (localStorage). Users, quotes and orders are **not shared between devices or people**. A live version needs a hosted database and secure login (for example Firebase or Supabase). Passwords here are demo-only and stored in plain text; do not enter real passwords.

## Run locally
```bash
npm install
npm run dev
```

## Rebuild the published site
The site is served from the `docs/` folder on `main`.
```bash
npm run build
```
