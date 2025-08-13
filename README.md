# Las Vegas Craps Game

An authentic web-based Las Vegas craps game with visual table layout, smart betting rules, and automatic chip management.

## Features

- **Authentic Craps Experience**: Full Las Vegas-style craps rules implementation
- **Visual Table Layout**: Real casino craps table design with proper betting areas
- **Visual Dice**: Dice with authentic dot patterns instead of numbers
- **Smart Betting System**: Automatic bet adjustments for optimal payouts
- **Proposition Bets**: Including hard ways, any seven, any craps, and more
- **Real-time Payouts**: Instant win/loss calculations with proper odds
- **Customizable Bankroll**: Set your own starting amount with no table minimums
- **Chip Management**: Automatic color-up system with casino chip values

## Prerequisites

Before running the application, ensure you have:

- **Node.js** (version 18 or higher)
- **npm** (comes with Node.js)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

This will install all required dependencies including:
- React 18 with TypeScript
- Express.js server
- Tailwind CSS for styling
- shadcn/ui components
- TanStack Query for state management
- Drizzle ORM for data handling

### 2. Start the Application

```bash
npm run dev
```

This command starts both the frontend and backend servers:
- Frontend: Vite development server with React
- Backend: Express.js API server
- Both servers run on the same port for seamless integration

### 3. Access the Game

Open your web browser and navigate to:
```
http://localhost:5000
```

The application will load with the craps table interface.

## How to Play

### Setting Your Bankroll
1. Click the "Set Bankroll" button in the header
2. Enter your desired starting amount (no minimum required)
3. Click confirm to start playing

### Placing Bets
1. Select a chip value from the chip rack
2. Click on any betting area on the table to place your bet
3. The system will automatically adjust bet amounts for optimal payouts when needed

### Rolling the Dice
1. Place at least one bet on the table
2. Click the "Roll Dice" button
3. Watch the visual dice roll with authentic dot patterns
4. See instant win/loss notifications and bankroll updates

### Betting Areas Available
- **Pass Line**: Basic line bet (1:1 payout)
- **Don't Pass**: Against the shooter (1:1 payout)
- **Field**: One-roll bet (1:1 or 2:1 payout)
- **Come/Don't Come**: Similar to pass/don't pass after point
- **Place Bets**: Bet on specific numbers (various payouts)
- **Proposition Bets**: High-risk, high-reward one-roll bets
  - Any Seven (4:1)
  - Any Craps (7:1)
  - Hard Ways (7:1 or 9:1)

## Technical Architecture

### Frontend
- **React 18** with TypeScript for type safety
- **Tailwind CSS** with custom casino theme
- **shadcn/ui** components for consistent design
- **TanStack Query** for server state management
- **Wouter** for lightweight routing

### Backend
- **Express.js** RESTful API
- **In-memory storage** for game data
- **Zod** for data validation
- **TypeScript** throughout the stack

### Game Logic
- Authentic Las Vegas craps rules
- Smart bet validation and adjustment
- Real-time payout calculations
- Proper game state management (come-out vs point phase)

## Development

### Project Structure
```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility functions and game rules
│   │   └── ...
├── server/                 # Backend Express server
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API routes
│   └── storage.ts         # Data storage layer
├── shared/                # Shared TypeScript types
└── ...
```

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build locally

### Environment Variables

No environment variables are required for basic functionality. The application uses in-memory storage suitable for development and testing.

## Game Rules Summary

### Pass Line Bet
- **Come-out roll**: Win on 7 or 11, lose on 2, 3, or 12
- **Point phase**: Win if point is rolled before 7

### Don't Pass Bet
- **Come-out roll**: Win on 2 or 3, lose on 7 or 11, push on 12
- **Point phase**: Win if 7 is rolled before point

### Field Bet
- One-roll bet
- Win on 2, 3, 4, 9, 10, 11, 12
- Pay double on 2 and 12

### Place Bets
- Bet on specific numbers (4, 5, 6, 8, 9, 10)
- Win when your number is rolled before 7
- Different payouts for each number

### Proposition Bets
- One-roll bets with high payouts
- Include any seven, any craps, and hard ways

## Browser Compatibility

The application works on all modern browsers including:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Troubleshooting

### Application Won't Start
- Ensure Node.js version 18+ is installed
- Delete `node_modules` and run `npm install` again
- Check that port 5000 is not already in use

### Game Not Responding
- Refresh the browser page
- Check browser console for any error messages
- Ensure JavaScript is enabled

### Betting Issues
- Set a bankroll before placing bets
- Ensure you have sufficient funds for the bet
- Some bets have minimum amounts that are automatically adjusted

## Contributing

This is a demonstration project showcasing modern web development practices with authentic casino game implementation.

## License

This project is for educational and demonstration purposes.