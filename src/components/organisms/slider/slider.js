// /**
//  * @file
//  * A Javascript file that is run on every page load.
//  *
//  */
(function ($, Drupal) {
  Drupal.behaviors.componentFloyd = {
    attach: function (context, settings) {

        function disableButton(button) {
          $(button)
            .removeClass('js-enabled')
            .attr('aria-hidden', 'true'); 
        }

        function enableButton(button) {
          $(button)
            .addClass('js-enabled')
            .removeAttr('aria-hidden', 'true');
        }

        function setScrollIncrement(slider) {
          // Based on slide visibility and number of slides, figure out scroll distance
          let slideWidth = slider.$slider.find('.slides > div').first().width();
          let increment = 1;
          if (slider.slidesVisible >= 2.75 && $(".pricing-card", slider.$slider).length < 1) {
            // If more slides are visible, reveal more slides at once to minimize extra clicks
            increment = 2;
            // On wider containers/screens, avoid having a half-slide remaining when close to the beginning/end.
            // This can still happen on smaller containers, but not worth trying to override it because we
            // could accidentally skip a whole slide instead.
            // (This issue happens because of our choice to center slides via CSS Scroll Snap)
            if (Math.round(slider.slidesVisible) >= slider.directionCount 
              && slider.directionCount >= 1) {
                increment = (slider.directionCount * 2);
            }
          }
          slider.scrollIncrement = (increment * slideWidth);
        }

        function countSlides(direction, slider) {
          let containerWidth = slider.$slideScrollable.width();
          let containerOffset = slider.$slideScrollable.offset().left;
          let slideWidth = slider.$slider.find('.slides > div').first().width();
          // Count how many slides *could* be visible at once based on slide width vs container width
          slider.slidesVisible = Math.trunc( (containerWidth / slideWidth) * 100 )/100;
          slider.$slideScrollable.attr('data-slides-visible', slider.slidesVisible);
          // Count number of slides that are not scrolled to yet on the left or right
          // If scrolling right, counting slides that may be partially hidden to the right (slideWidth/2)
          slider.directionCount = 0;
          slider.$slideItems.each(function(index, slide) {
            let offset = $(this).offset().left;
            if ((direction == "right" && (offset + (slideWidth / 2) >= (containerOffset + containerWidth)) ) || 
                ( direction == "left" && ($(this).offset().left < containerOffset) )) {
                  slider.directionCount ++;
            }
          });
        }

        function handleButtonClick(direction, slider) {
          let leftPos = slider.$slideScrollable.scrollLeft();
          if (direction == 'left') {
            slider.$slideScrollable.scrollLeft(leftPos - slider.scrollIncrement);
          }
          else {
            slider.$slideScrollable.scrollLeft(leftPos + slider.scrollIncrement);
          }
        }

        function handleButtonVisbility(slider) {
          var scrollLeftMax = slider.$slideScrollable[0].scrollWidth - slider.$slideScrollable[0].clientWidth;
          var scrollLeftCurrent = slider.$slideScrollable.scrollLeft();
          // If the slider is buried beneath a tab (height = 0), do not run this show/hide logic yet
          if (slider.$slider.height() > 0) {
            if (scrollLeftCurrent + 1 >= scrollLeftMax) {
              disableButton(slider.$scrollNext);
            }
            if (scrollLeftCurrent + 1 < scrollLeftMax) {
              enableButton(slider.$scrollNext);
            }
            if (scrollLeftCurrent == 0) {
              disableButton(slider.$scrollPrev);
            }
            if (scrollLeftCurrent > 0) {
              enableButton(slider.$scrollPrev);
            }
          }
        }

        function labelSlides(slider, slide, index) {
          // Add slide count label for a11y
          var labelString = Drupal.t('Slide @current of @total', {'@current': index + 1, '@total': slider.slideCount});
          $(slide)
            .attr('aria-label', labelString)
            .attr('data-slide', index + 1);
        }

        // For each slider on the page, attach all event handling
        $('.hotsheet-slider').once().each(function() {
          let slider = {
            $slider: $(this),
            $slideScrollable: $(this).find('.slides'),
            $slideItems: $(this).find(".slides > div"),
            $scrollButtons: $(this).find('.slider-nav'),
            $scrollNext: $(this).find('.slider-nav--next'),
            $scrollPrev: $(this).find('.slider-nav--prev'),
            slideCount: $(this).find('.slides > div').length,
            $slideExpand: $(this).find('button.expand'),
          }

          handleButtonVisbility(slider);
          slider.$slideScrollable.attr('data-slides-total', slider.slideCount);
          slider.$slideItems.each(function(index, slide) {
            labelSlides(slider, slide, index);
          });
          
          slider.$scrollButtons.on("touchstart click", function (e) {
            let direction = $(e.currentTarget).attr('data-direction');
            countSlides(direction, slider);
            setScrollIncrement(slider);
            handleButtonClick(direction, slider);
            handleButtonVisbility(slider);
          });
          slider.$slideExpand.on("touchstart click", function (e) {
            setTimeout(function() {
              handleButtonVisbility(slider);
            }, 500);
          });
          slider.$slideScrollable.on("scroll", function (e) {
            handleButtonVisbility(slider);
          });
          $(window).on("resize", function () {
            handleButtonVisbility(slider);
          });

          // If inside a Layout make sure overflow property exists
          if ((slider.$slider).parents(".brick--type--layout").length > 0) {
            slider.$slider
              .parents(".brick--type--layout")
              .first()
              .css("overflow", "hidden");
          }
        });

        //Slides can get a double responsive-video wrapper inside Floyd
        $(".responsive-video .responsive-video").unwrap();
    }
  };
})(jQuery, Drupal);
