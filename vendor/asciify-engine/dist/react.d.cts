import { HTMLAttributes, Ref, ReactElement, RefCallback } from 'react';

/**
 * asciify-engine/react: the kit and the glyph field in React. One hook mounts any kit function (or `background`, or
 * `mountGlyphField`) on an element, keeps its options in step with your props, and destroys it on unmount; StrictMode's
 * double mount and server rendering are both safe. React is a peer dependency of this entry only.
 *
 * ```tsx
 * import { useAsciify } from 'asciify-engine/react';
 * import { odometer } from 'asciify-engine/kit';
 *
 * function Price({ value }: { value: number }) {
 *   const [ref] = useAsciify(odometer, { value });
 *   return <span ref={ref} />;
 * }
 * ```
 */

/** What a kit function returns: anything with `destroy()`, and usually `update()`. */
interface AsciifyHandle {
    destroy(): void;
    update?(options: never): void;
}
/** A kit function, `background`, `mountGlyphField` (on a canvas), or your own: mounts on an element with options and returns a handle. */
type AsciifyMount<O, H extends AsciifyHandle, E extends HTMLElement = HTMLElement> = (element: E, options: O) => H;
/**
 * The binding the hook drives, without React: attach an element, set options as they change, detach. Functions in the
 * options (onChange, onSubmit …) are passed as stable wrappers that call the latest one, so a new callback each render
 * never remounts or re-updates the component.
 */
declare function createAsciifyBinding<O, H extends AsciifyHandle, E extends HTMLElement = HTMLElement>(mount: AsciifyMount<O, H, E>, onHandle?: (handle: H | null) => void): {
    attach(next: E | null): void;
    set(options: O | undefined): void;
    detach(): void;
    readonly handle: H | null;
};
/**
 * Mounts `mount` (a kit function such as `odometer`, `background`, `mountGlyphField` …) on the element the returned ref
 * is given. Options that change are sent through the handle's `update()`; a different element mounts again. The function is
 * read when the element mounts, so an inline arrow is fine; to switch to another component, give the element a new `key`.
 * Returns the ref and the handle (null until mounted, and on the server).
 */
declare function useAsciify<O, H extends AsciifyHandle, E extends HTMLElement = HTMLElement>(mount: AsciifyMount<O, H, E>, options?: O): [RefCallback<E>, H | null];
type AsciifyProps<O, H extends AsciifyHandle> = HTMLAttributes<HTMLElement> & {
    /** The kit function to mount, such as `background` or `odometer`. */
    mount: AsciifyMount<O, H>;
    options?: O;
    /** The element to render. Default `div`. */
    as?: keyof HTMLElementTagNameMap;
    /** Called with the handle once mounted, and with null when it goes. */
    onHandle?: (handle: H | null) => void;
};
/**
 * An element with a kit component mounted on it: `<Asciify mount={background} options={{ preset: 'flow' }} className="hero">…</Asciify>`.
 * Your children stay ordinary HTML, read by screen readers and search engines as they are.
 */
declare const Asciify: <O, H extends AsciifyHandle>(props: AsciifyProps<O, H> & {
    ref?: Ref<HTMLElement>;
}) => ReactElement | null;

export { Asciify, type AsciifyHandle, type AsciifyMount, type AsciifyProps, createAsciifyBinding, useAsciify };
