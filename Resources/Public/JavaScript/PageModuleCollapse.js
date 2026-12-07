import Persistent from '@typo3/backend/storage/persistent.js';
import DocumentService from '@typo3/core/document-service.js';

    DocumentService.ready().then(() => {
      let selectors = {
        button: 'button[data-b13-collapse]',
        toolbarContainer: '.t3-page-ce-header',
        rightToolbarContainer: '.t3-page-ce-header-right > .btn-toolbar'
      };
      document.querySelectorAll(selectors.button).forEach((btn) => {
        const substituteContent = JSON.parse(btn.dataset.b13Title);
        // move each element to the right spot first.
        let toolbar = btn.closest(selectors.toolbarContainer);
        btn.remove();
        if (document.querySelector(btn.dataset.bsTarget) == null) {
          // no element-preview
          return;
        }
        toolbar.querySelector(selectors.rightToolbarContainer).append(btn);
        const substituteNode = document.createElement('div');
        substituteNode.innerHTML = '<strong>' + substituteContent['title'] + '</strong>' + ' ' + substituteContent['type'];
        substituteNode.classList.add('p-2');

        const target = document.querySelector(btn.dataset.bsTarget);

        // Update the correct status as we are unable to modify the templates
        target.classList.add('collapse');
        if (btn.getAttribute('aria-expanded') == 'true') {
          target.classList.add('show');
          substituteNode.classList.add('d-none');
        }
        // Add event handles to update BE_USERs->uc when collapse/show is used
        // Bootstrap collapse events bubble: ignore events of nested elements
        // (e.g. content elements inside a container), otherwise the state of
        // the parent element would be modified as well.
        // The CE is expanded again
        target.addEventListener('show.bs.collapse', (event) => {
          if (event.target !== target) {
            return;
          }
          Persistent.removeFromList('B13.Collapse', btn.dataset.b13Collapse);
          substituteNode.classList.add('d-none');
        });
        // The CE is about to be collapsed
        target.addEventListener('hide.bs.collapse', (event) => {
          if (event.target !== target) {
            return;
          }
          if (Persistent.isset('B13.Collapse') === false) {
            Persistent.set('B13.Collapse','');
          }
          Persistent.addToList('B13.Collapse', btn.dataset.b13Collapse);
          substituteNode.classList.remove('d-none');
        });

        // Add the substitute content
        target.parentNode.prepend(substituteNode);
      });
    });
