interface MiddlewareAPI<S = any, D = any> {
    getState: () => S;
    dispatch: (action: D) => any;
}

interface Middleware<S = any, D = any> {
    (api: MiddlewareAPI<S, D>): (next: (action: D) => any) => (action: D) => any;
}

export const middlewares: Middleware[] = [
    (store: MiddlewareAPI) => (next: (action: any) => any) => (action: any) => {
        console.log('[Middleware] Dispatching:', action)
        return next(action)
    }
]
