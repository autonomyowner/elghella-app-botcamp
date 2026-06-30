# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

# Design system

The app uses the **Light Teal "Paper"** design system — see `DESIGN_SYSTEM.md`.
All colors/gradients/radii come from `src/theme/theme.ts` (single source of truth).
Never hardcode hex values in screens/components; import tokens from `theme.ts`.
Key rule: white text only on the teal hero/gradient — on white cards or the mist
page use `colors.tx`.
