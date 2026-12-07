# Media Library bulk actions

The dashboard page is `../pages/MediaLibraryPage.jsx`. The shared media picker
continues to use single-image selection and does not enable bulk selection.

## Uploads and progress

The page sends individual files through `uploadMedia` and `runBatch`, with at
most three requests in flight. The existing server endpoint validates each
image. Successful uploads remain saved if other files fail; the result lists
failed files and retries only those files. A new upload selection is available
after failures are retried successfully or dismissed.

`components/ui/ProgressBar.jsx` is a reusable, labelled determinate progress
bar. It clamps its value to the supplied range and exposes progressbar ARIA
attributes and uses a green fill. The page keeps upload progress visible while
uploads run. Once they finish, an X button lets the administrator close the
progress display. Failure details and their retry action stay visible until
retried or dismissed.
Once uploads finish, `useMediaLibrary.refreshLoaded` reloads the previously
loaded pages under the active search. A single upload opens its details; a
multiple-file upload does not.

## Selection and deletion

The page stores deletion selection separately from the image open in the
details panel. `MediaGrid` renders the shared `components/ui/Checkbox.jsx` on
each image in selection mode. The header checkbox selects only images currently
loaded under the active search, shows an indeterminate state for a partial
selection, and clears the selection when all loaded images are selected. Newly
loaded images are not automatically selected. Changing the search clears the
selection. The checkbox tooltip explains this scope and search behavior.

`ConfirmationDialog` confirms the selected count. Individual deletes run via
the existing protected endpoint, with at most three requests in flight. Images
still in use are rejected by the server. Successful items are removed from the
selection; failures stay selected and are listed for review. The details panel
is cleared only when its image was deleted. The grid is refreshed after deletion.
The page prevents duplicate submissions while an operation is running.

Messages live in `mediaMessages.js` for English, Dari, and Pashto. Keep labels,
right-to-left layouts, keyboard operation, partial failures, infinite loading,
and the picker behavior in mind when extending these controls.
