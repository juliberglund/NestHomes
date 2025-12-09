
  # Schema App

  This is a code bundle for Schema App. The original project is available at https://www.figma.com/design/VAR9CbbCcbzBPBaWZlodiQ/Schema-App.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## Open the existing design in Expo (web view)

  The folder `expo-app` is an Expo wrapper that loads the current Vite-webb via a WebView so the design remains oförändrad.

  1. Start the Vite app on your LAN: `npm run dev -- --host`
  2. In another terminal: `cd expo-app && npm install`
  3. Start Expo with the web URL set (replace `<din-ip>` with your machine IP):  
     `EXPO_PUBLIC_WEB_URL=http://<din-ip>:5173 npm start`

  The default `EXPO_PUBLIC_WEB_URL` fallback is `http://localhost:5173`, which only works in Expo web mode.
  
