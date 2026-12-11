# Blip Toast

[![npm version](https://img.shields.io/npm/v/blip-toast.svg)](https://www.npmjs.com/package/blip-toast)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

Modern toast notifications for React Native — smooth animations, promise states, and a headless, fully customizable layout. Works on iOS, Android, and Web.

## Features

- **Animated stack** — smooth enter/exit and stacked layout powered by the Animated API
- **Variants** — `default`, `success`, `error`, `warning`, `info`, and `loading`
- **Promise toasts** — `toast.promise()` with loading → success/error morphing
- **Flexible positioning** — top, bottom, and corner positions
- **Interactive** — action buttons, press handlers, and auto-dismiss with progress
- **Customizable** — themes, durations, colors, animation presets, and custom icons
- **Headless layout** — restyle via `styles`, swap pieces via `slots`, or own the card with `renderToast`
- **Cross-platform** — iOS, Android, and React Native Web
- **Lightweight** — tree-shakeable, minimal footprint

## Installation

```bash
npm install blip-toast react-native-svg
```

```bash
# yarn
yarn add blip-toast react-native-svg

# pnpm
pnpm add blip-toast react-native-svg
```

`react` and `react-native` are peer dependencies and are expected to already be in your app.

## Quick Start

Mount one `ToastContainer` near the root, then call `toast` from anywhere.

```tsx
import toast, { ToastContainer } from 'blip-toast';

export default function App() {
  return (
    <>
      <Button title="Show toast" onPress={() => toast('Hello, world!')} />
      <ToastContainer />
    </>
  );
}
```

## Usage

```tsx
toast('Saved');
toast.success('Profile updated');
toast.error('Something went wrong');
toast.warning('Low storage');
toast.info('New message');
```

### With options

```tsx
toast.error('Something went wrong', {
  description: 'Please try again.',
  duration: 5000,
  position: 'top-right',
});
```

### With action

```tsx
toast('File deleted', {
  action: {
    label: 'Undo',
    onPress: () => restoreFile(),
  },
});
```

### Promise

```tsx
toast.promise(saveData(), {
  loading: 'Saving…',
  success: 'Saved successfully',
  error: 'Unable to save data',
});
```

### Update & dismiss

```tsx
const t = toast('Uploading…');

toast.update(t.id, { title: 'Upload complete', variant: 'success' });

t.dismiss(); // dismiss one
toast.dismissAll(); // dismiss all
```

### Custom layout

Reshape the toast UI without giving up animations, timing, promise morphing, or accessibility. Three composable tiers, per `<ToastContainer>` or app-wide via `<ToastConfigProvider>` (container props win):

```tsx
import { ToastContainer, ToastConfigProvider } from 'blip-toast';

// 1. Re-skin with style overrides
<ToastContainer styles={{ content: { borderRadius: 12 }, title: { fontSize: 15 } }} />;

// 2. Swap a piece
<ToastContainer slots={{ Icon: MyIcon, ActionButton: MyButton }} />;

// 3. Own the inner card (behavior stays built-in)
<ToastContainer
  renderToast={({ title, description, colors, icon, progressBar, runAction, action }) => (
    <View style={{ backgroundColor: colors.background, padding: 14, borderRadius: 16 }}>
      {icon}
      <Text style={{ color: colors.accent, fontWeight: '700' }}>{title}</Text>
      {description ? <Text style={{ color: colors.text }}>{description}</Text> : null}
      {action ? (
        <Pressable onPress={runAction}>
          <Text>{action.label}</Text>
        </Pressable>
      ) : null}
      {progressBar}
    </View>
  )}
/>;

// Configure once at the root
<ToastConfigProvider config={{ renderToast: MyToast }}>
  <App />
  <ToastContainer />
</ToastConfigProvider>;
```

## Options

| Option         | Type                                                                                | Default     | Description                              |
| -------------- | ----------------------------------------------------------------------------------- | ----------- | ---------------------------------------- |
| `title`        | `string`                                                                            | -           | Toast message                            |
| `description`  | `string`                                                                            | -           | Supporting text                          |
| `variant`      | `'default' \| 'success' \| 'error' \| 'warning' \| 'info' \| 'loading'`             | `'default'` | Visual style                             |
| `duration`     | `number`                                                                            | `4000`      | Auto-dismiss (ms), `Infinity` to persist |
| `position`     | `'top' \| 'bottom' \| 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'bottom'`  | Screen position                          |
| `dismissible`  | `boolean`                                                                           | `true`      | Allow user dismissal                     |
| `onDismiss`    | `() => void`                                                                        | -           | Called on dismiss                        |
| `onPress`      | `() => void`                                                                        | -           | Called on press                          |
| `icon`         | `ReactNode`                                                                         | -           | Custom icon                              |
| `action`       | `{ label: string; onPress: () => void }`                                            | -           | Action button                            |
| `preset`       | `'smooth' \| 'bouncy' \| 'subtle' \| 'snappy'`                                      | -           | Animation preset                         |
| `theme`        | `'light' \| 'dark'`                                                                 | -           | Per-toast theme                          |
| `showProgress` | `boolean`                                                                           | `false`     | Show progress bar                        |

## Hooks

```tsx
import { useToasts } from 'blip-toast';

function ToastList() {
  const toasts = useToasts();
  return toasts.map((t) => <Text key={t.id}>{t.options.title}</Text>);
}
```

## Contributing

Contributions are welcome — see the [Contributing Guide](CONTRIBUTING.md).

## License

MIT © [João Tambue](https://github.com/joao-tambue)
