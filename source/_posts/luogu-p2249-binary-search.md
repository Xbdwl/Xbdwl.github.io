---
title: 洛谷 P2249 【深基13.例1】查找 · 二分入门
date: 2026-12-10 20:15:00
updated: 2026-12-10 20:15:00
description: 第一次出现位置的二分写法，顺便把 lower_bound 的边界讲清楚。
categories:
  - 题解
tags:
  - 二分
  - 洛谷
mathjax: true
---

## 题目

[洛谷 P2249 【深基13.例1】查找](https://www.luogu.com.cn/problem/P2249)

给定 $n$ 个**单调不下降**的整数 $a_1 \le a_2 \le \dots \le a_n$，以及 $m$ 次询问，每次给出 $x$，求 $x$ 在数组中**第一次出现**的位置（下标从 1 开始）；若不存在输出 `-1`。

数据范围：$1 \le n, m \le 10^6$，$0 \le a_i, x \le 10^9$。

<!-- more -->

## 思路

因为数组有序，可以对每次询问做二分，找到**第一个 $\ge x$ 的位置** $p$。

- 若 $p \le n$ 且 $a_p = x$，答案就是 $p$；
- 否则数组里没有 $x$，输出 `-1`。

二分写法的关键是区间含义要固定。这里用左闭右开区间 $[l, r)$：

- 循环条件 `l < r`；
- 取 `mid = (l + r) / 2`；
- 若 `a[mid] < x`，说明答案一定在 `mid` 右边，令 `l = mid + 1`；
- 否则答案在 `mid` 或它左边，令 `r = mid`。

循环结束时 `l == r` 就是第一个满足 `a[i] >= x` 的位置。

## 复杂度

每次询问 $O(\log n)$，总时间
$$O(n + m\log n)$$
空间 $O(n)$。

## 代码

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<int> a(n);
    for (int &x : a) cin >> x;

    while (m--) {
        int x;
        cin >> x;

        int l = 0, r = n;          // 区间 [l, r)
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (a[mid] < x) l = mid + 1;
            else r = mid;
        }

        // l 是第一个 a[l] >= x 的位置；用 0-based 下标判断，输出时 +1
        if (l < n && a[l] == x) cout << l + 1 << '\n';
        else cout << -1 << '\n';
    }
    return 0;
}
```

等价的库函数写法（面试/比赛都可以直接用）：

```cpp
int p = lower_bound(a.begin(), a.end(), x) - a.begin();
cout << (p < n && a[p] == x ? p + 1 : -1) << '\n';
```

## 坑点

1. **`mid` 溢出**：`(l + r) / 2` 在 `l, r` 很大时会溢出，写 `l + (r - l) / 2` 更稳。
2. **下标的 0/1 混淆**：代码里是 0-based，题目要求 1-based，输出时记得 `+1`。
3. **重复元素**：普通二分（找到就返回）会返回任意一个位置，这里必须求**第一个**，所以要用「第一个 $\ge x$」的写法，而不是「等于就返回」。
4. **死循环**：`l = mid` 配合 `mid = (l + r) / 2` 在 `r = l + 1` 时会卡住，所以向左收缩必须用 `r = mid`、向右必须用 `l = mid + 1`。
