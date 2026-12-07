import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AppState {
  sidebarCollapsed: boolean;
}

const initialState: AppState = {
  sidebarCollapsed: false,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
  },
});

export const { setSidebarCollapsed, toggleSidebar } = appSlice.actions;
export default appSlice.reducer;
