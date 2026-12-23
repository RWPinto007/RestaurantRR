'use client';

import { useEffect, useState } from 'react';
import { CATALOG, type MenuItem } from '../data/menu';
import { fetchMenu } from '../services/menuService';

export function useMenu() {
  const [items, setItems] = useState<MenuItem[]>(CATALOG);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMenu()
      .then((menu) => {
        if (active && menu.length > 0) {
          setItems(menu);
          setLive(true);
        }
      })
      .catch(() => {
        if (active) setLive(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { items, live };
}
