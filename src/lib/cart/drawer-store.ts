type Listener = () => void;

class DrawerStore {
  private open = false;
  private listeners = new Set<Listener>();

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.open;
  getServerSnapshot = () => false;

  setOpen(open: boolean) {
    this.open = open;
    this.listeners.forEach((l) => l());
  }
}

export const cartDrawerStore = new DrawerStore();