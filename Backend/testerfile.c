#include <stdio.h>

int factorial(int a) {
	if (a == 1) {
		return 1;
	}
	else if (a == 0) {
		return 1;
	}
	
	return a * factorial(a - 1);
}
int combination_w_rep(int r, int n) {
	int t1 = factorial(r);
	int t2 = factorial(r + n - 1);
	int t3 = factorial(n - 1);
	return t2 / (t1 * t3);
}

int main() {
	printf("Comb w/ rep (3 things, 4 types): %d\n", combination_w_rep(3, 4));
	return 0;
}