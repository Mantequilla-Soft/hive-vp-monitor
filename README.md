# Hive VP Monitor

A real-time dashboard for tracking Voting Power (VP / Voting Mana) of Hive blockchain accounts.

## Features

- **Live VP Tracking**: Real-time calculation of VP with regeneration (updates every second)
- **Account Management**: Add/remove Hive accounts with validation
- **Auto-refresh**: Configurable API polling (15s / 30s / 1min / 5min)
- **Dual View Modes**: Switch between card view and table view
- **Color-coded Warnings**:
  - Green: Safe to vote (< 85%)
  - Yellow: Warning zone (85-97%)
  - Red: Danger zone (≥ 97% - wastes curation rewards)
- **LocalStorage Persistence**: Tracked accounts persist across page reloads
- **RPC Node Failover**: Automatic fallback between multiple Hive RPC nodes
- **Fully Client-side**: No backend required, deployable as static site

## Tech Stack

- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Hive Blockchain API** (via public RPC nodes)

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Build for Production

```bash
npm run build
```

This creates a static export in the `out/` directory.

### Deploy to Vercel

```bash
vercel
```

Or connect your GitHub repository to Vercel for automatic deployments.

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main dashboard page
│   └── globals.css         # Global styles
├── components/
│   ├── AddAccountForm.tsx  # Account input with validation
│   ├── AccountCard.tsx     # Card view component
│   └── AccountTable.tsx    # Table view component
├── lib/
│   └── hive-api.ts         # Hive API client with failover
├── utils/
│   ├── vp-calculator.ts    # VP calculation with regeneration formula
│   └── local-storage.ts    # LocalStorage service
└── config/
    └── vp-thresholds.ts    # Warning threshold configuration
```

## How VP Calculation Works

Voting Power regenerates at **20% per day**, reaching full capacity in **5 days** (432,000 seconds).

The calculation formula (from `utils/vp-calculator.ts`):

```typescript
elapsed = current_time - last_update_time
regenerated = (elapsed * maxMana) / REGEN_SECONDS
totalMana = min(maxMana, currentMana + regenerated)
votingPower = (totalMana / maxMana) * 10000  // 0-10000 scale
```

## Customizing Warning Thresholds

Edit `config/vp-thresholds.ts` to adjust when warnings appear:

```typescript
export const VP_THRESHOLDS = {
  SAFE_MAX: 85,      // Green below this
  WARNING_MAX: 97,   // Yellow between SAFE_MAX and WARNING_MAX
                     // Red at or above WARNING_MAX
};
```

## API Documentation

The VP calculation formula and Hive API details are documented in the **Hive Master Skill**:

- VP Math: `.claude/skills/hive-master/content.md` (lines 184-208)
- API Reference: `.claude/skills/hive-master/api-reference.md`

## RPC Nodes

The app uses these public Hive RPC nodes with automatic failover:

1. `https://api.hive.blog` (primary)
2. `https://api.deathwing.me`
3. `https://api.openhive.network`

## Future Enhancements (Out of Scope for MVP)

- Discord bot integration for VP alerts
- User accounts/login
- Historical VP charts
- Push notifications
- Custom alert thresholds per account

## License

MIT
