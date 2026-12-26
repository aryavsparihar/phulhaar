/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as StorefrontAPI from '@shopify/hydrogen/storefront-api-types';

export type ArtistsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ArtistsQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'handle'> & {
        displayName?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        city?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        statement?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        oneLine?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        state?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
        traditions?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        portrait?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            image?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url' | 'altText' | 'width' | 'height'>
            >;
          }>;
        }>;
      }
    >;
  };
};

export type HomeBannerQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type HomeBannerQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'id'> & {
        order?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        eyebrow?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        headline?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        text?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        button_1_label?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        button_1_link?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        button_2_label?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        button_2_link?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        background_colour?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        background_picture?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
          }>;
        }>;
        picture_position?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        dimming?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        show_verified?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        front_work?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Product, 'handle' | 'title'> & {
              featuredImage?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Image, 'url'>
              >;
              artist?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<{
                  name?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                }>;
              }>;
            }
          >;
        }>;
        front_picture?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
          }>;
        }>;
        is_orbit?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        orbit_latest?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        orbit_works?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<
              Pick<StorefrontAPI.Product, 'handle' | 'title'> & {
                featuredImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
                artist?: StorefrontAPI.Maybe<{
                  reference?: StorefrontAPI.Maybe<{
                    name?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }>;
                }>;
              }
            >;
          }>;
        }>;
      }
    >;
  };
};

export type ArtworkCardFragment = Pick<
  StorefrontAPI.Product,
  | 'id'
  | 'handle'
  | 'title'
  | 'vendor'
  | 'productType'
  | 'availableForSale'
  | 'createdAt'
> & {
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'altText' | 'url' | 'width' | 'height'>
  >;
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  artist?: StorefrontAPI.Maybe<{
    reference?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Metaobject, 'handle'> & {
        displayName?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        artistId?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        showFirstCollector?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
      }
    >;
  }>;
  year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  availability?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  mediums?: StorefrontAPI.Maybe<{
    references?: StorefrontAPI.Maybe<{
      nodes: Array<{
        field?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
      }>;
    }>;
  }>;
  surface?: StorefrontAPI.Maybe<{
    reference?: StorefrontAPI.Maybe<{
      field?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    }>;
  }>;
  framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  readyToHang?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  whereItSits?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  indoorsOutdoors?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  materialFinish?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
};

export type MoneyFragment = Pick<
  StorefrontAPI.MoneyV2,
  'currencyCode' | 'amount'
>;

export type CartLineFragment = Pick<
  StorefrontAPI.CartLine,
  'id' | 'quantity'
> & {
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  cost: {
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    amountPerQuantity: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
  };
  merchandise: Pick<
    StorefrontAPI.ProductVariant,
    'id' | 'availableForSale' | 'requiresShipping' | 'title'
  > & {
    compareAtPrice?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    image?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
    product: Pick<
      StorefrontAPI.Product,
      | 'handle'
      | 'title'
      | 'id'
      | 'vendor'
      | 'productType'
      | 'availableForSale'
      | 'createdAt'
    > & {
      city?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      featuredImage?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'altText' | 'url' | 'width' | 'height'>
      >;
      priceRange: {
        minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      };
      artist?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metaobject, 'handle'> & {
            displayName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            artistId?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            showFirstCollector?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }
        >;
      }>;
      year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      availability?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      mediums?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }>;
      surface?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          field?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MetaobjectField, 'value'>
          >;
        }>;
      }>;
      framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      readyToHang?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      whereItSits?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      indoorsOutdoors?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      materialFinish?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
    };
    selectedOptions: Array<
      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
    >;
  };
  parentRelationship?: StorefrontAPI.Maybe<{
    parent: Pick<StorefrontAPI.CartLine, 'id'>;
  }>;
};

export type CartLineComponentFragment = Pick<
  StorefrontAPI.ComponentizableCartLine,
  'id' | 'quantity'
> & {
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  cost: {
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    amountPerQuantity: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
  };
  merchandise: Pick<
    StorefrontAPI.ProductVariant,
    'id' | 'availableForSale' | 'requiresShipping' | 'title'
  > & {
    compareAtPrice?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    image?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
    product: Pick<
      StorefrontAPI.Product,
      | 'handle'
      | 'title'
      | 'id'
      | 'vendor'
      | 'productType'
      | 'availableForSale'
      | 'createdAt'
    > & {
      city?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      featuredImage?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'altText' | 'url' | 'width' | 'height'>
      >;
      priceRange: {
        minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      };
      artist?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metaobject, 'handle'> & {
            displayName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            artistId?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            showFirstCollector?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }
        >;
      }>;
      year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      availability?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      mediums?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }>;
      surface?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          field?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MetaobjectField, 'value'>
          >;
        }>;
      }>;
      framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      readyToHang?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      whereItSits?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      indoorsOutdoors?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      materialFinish?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
    };
    selectedOptions: Array<
      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
    >;
  };
  lineComponents: Array<
    Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
      attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
      cost: {
        totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        amountPerQuantity: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
        compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
        >;
      };
      merchandise: Pick<
        StorefrontAPI.ProductVariant,
        'id' | 'availableForSale' | 'requiresShipping' | 'title'
      > & {
        compareAtPrice?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
        >;
        price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        image?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        product: Pick<
          StorefrontAPI.Product,
          | 'handle'
          | 'title'
          | 'id'
          | 'vendor'
          | 'productType'
          | 'availableForSale'
          | 'createdAt'
        > & {
          city?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'altText' | 'url' | 'width' | 'height'
            >
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          artist?: StorefrontAPI.Maybe<{
            reference?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metaobject, 'handle'> & {
                displayName?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
                artistId?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
                showFirstCollector?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
              }
            >;
          }>;
          year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          availability?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          heightCm?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          mediums?: StorefrontAPI.Maybe<{
            references?: StorefrontAPI.Maybe<{
              nodes: Array<{
                field?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
              }>;
            }>;
          }>;
          surface?: StorefrontAPI.Maybe<{
            reference?: StorefrontAPI.Maybe<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
          framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          readyToHang?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          whereItSits?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          indoorsOutdoors?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          materialFinish?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
        };
        selectedOptions: Array<
          Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
        >;
      };
      parentRelationship?: StorefrontAPI.Maybe<{
        parent: Pick<StorefrontAPI.CartLine, 'id'>;
      }>;
    }
  >;
};

export type CartApiQueryFragment = Pick<
  StorefrontAPI.Cart,
  'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
> & {
  appliedGiftCards: Array<
    Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
      amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    }
  >;
  buyerIdentity: Pick<
    StorefrontAPI.CartBuyerIdentity,
    'countryCode' | 'email' | 'phone'
  > & {
    customer?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Customer,
        'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
      >
    >;
  };
  lines: {
    nodes: Array<
      | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
          };
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'requiresShipping' | 'title'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              | 'handle'
              | 'title'
              | 'id'
              | 'vendor'
              | 'productType'
              | 'availableForSale'
              | 'createdAt'
            > & {
              city?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              featuredImage?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'id' | 'altText' | 'url' | 'width' | 'height'
                >
              >;
              priceRange: {
                minVariantPrice: Pick<
                  StorefrontAPI.MoneyV2,
                  'amount' | 'currencyCode'
                >;
              };
              artist?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metaobject, 'handle'> & {
                    displayName?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                    artistId?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                    showFirstCollector?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }
                >;
              }>;
              year?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              availability?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              heightCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              widthCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              depthCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              mediums?: StorefrontAPI.Maybe<{
                references?: StorefrontAPI.Maybe<{
                  nodes: Array<{
                    field?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }>;
                }>;
              }>;
              surface?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<{
                  field?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                }>;
              }>;
              framed?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              rarity?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              readyToHang?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              whereItSits?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              indoorsOutdoors?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              materialFinish?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
            };
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
          };
          parentRelationship?: StorefrontAPI.Maybe<{
            parent: Pick<StorefrontAPI.CartLine, 'id'>;
          }>;
        })
      | (Pick<StorefrontAPI.ComponentizableCartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
          };
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'requiresShipping' | 'title'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              | 'handle'
              | 'title'
              | 'id'
              | 'vendor'
              | 'productType'
              | 'availableForSale'
              | 'createdAt'
            > & {
              city?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              featuredImage?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'id' | 'altText' | 'url' | 'width' | 'height'
                >
              >;
              priceRange: {
                minVariantPrice: Pick<
                  StorefrontAPI.MoneyV2,
                  'amount' | 'currencyCode'
                >;
              };
              artist?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metaobject, 'handle'> & {
                    displayName?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                    artistId?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                    showFirstCollector?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }
                >;
              }>;
              year?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              availability?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              heightCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              widthCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              depthCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              mediums?: StorefrontAPI.Maybe<{
                references?: StorefrontAPI.Maybe<{
                  nodes: Array<{
                    field?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }>;
                }>;
              }>;
              surface?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<{
                  field?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                }>;
              }>;
              framed?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              rarity?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              readyToHang?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              whereItSits?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              indoorsOutdoors?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              materialFinish?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
            };
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
          };
          lineComponents: Array<
            Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
              attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
              cost: {
                totalAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
                amountPerQuantity: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
                compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                >;
              };
              merchandise: Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'availableForSale' | 'requiresShipping' | 'title'
              > & {
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                >;
                price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                image?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'id' | 'url' | 'altText' | 'width' | 'height'
                  >
                >;
                product: Pick<
                  StorefrontAPI.Product,
                  | 'handle'
                  | 'title'
                  | 'id'
                  | 'vendor'
                  | 'productType'
                  | 'availableForSale'
                  | 'createdAt'
                > & {
                  city?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  featuredImage?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'altText' | 'url' | 'width' | 'height'
                    >
                  >;
                  priceRange: {
                    minVariantPrice: Pick<
                      StorefrontAPI.MoneyV2,
                      'amount' | 'currencyCode'
                    >;
                  };
                  artist?: StorefrontAPI.Maybe<{
                    reference?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Metaobject, 'handle'> & {
                        displayName?: StorefrontAPI.Maybe<
                          Pick<StorefrontAPI.MetaobjectField, 'value'>
                        >;
                        artistId?: StorefrontAPI.Maybe<
                          Pick<StorefrontAPI.MetaobjectField, 'value'>
                        >;
                        showFirstCollector?: StorefrontAPI.Maybe<
                          Pick<StorefrontAPI.MetaobjectField, 'value'>
                        >;
                      }
                    >;
                  }>;
                  year?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  availability?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  heightCm?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  widthCm?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  depthCm?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  mediums?: StorefrontAPI.Maybe<{
                    references?: StorefrontAPI.Maybe<{
                      nodes: Array<{
                        field?: StorefrontAPI.Maybe<
                          Pick<StorefrontAPI.MetaobjectField, 'value'>
                        >;
                      }>;
                    }>;
                  }>;
                  surface?: StorefrontAPI.Maybe<{
                    reference?: StorefrontAPI.Maybe<{
                      field?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.MetaobjectField, 'value'>
                      >;
                    }>;
                  }>;
                  framed?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  rarity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  readyToHang?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  whereItSits?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  indoorsOutdoors?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  materialFinish?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                };
                selectedOptions: Array<
                  Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                >;
              };
              parentRelationship?: StorefrontAPI.Maybe<{
                parent: Pick<StorefrontAPI.CartLine, 'id'>;
              }>;
            }
          >;
        })
    >;
  };
  cost: {
    subtotalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    totalDutyAmount?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    totalTaxAmount?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
  };
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  discountCodes: Array<
    Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
  >;
};

export type MenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
>;

export type ChildMenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
>;

export type ParentMenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
> & {
  items: Array<
    Pick<
      StorefrontAPI.MenuItem,
      'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
    >
  >;
};

export type MenuFragment = Pick<StorefrontAPI.Menu, 'id'> & {
  items: Array<
    Pick<
      StorefrontAPI.MenuItem,
      'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
    > & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        >
      >;
    }
  >;
};

export type ShopFragment = Pick<
  StorefrontAPI.Shop,
  'id' | 'name' | 'description'
> & {
  primaryDomain: Pick<StorefrontAPI.Domain, 'url'>;
  brand?: StorefrontAPI.Maybe<{
    logo?: StorefrontAPI.Maybe<{
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
    }>;
  }>;
};

export type HeaderQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  headerMenuHandle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type HeaderQuery = {
  shop: Pick<StorefrontAPI.Shop, 'id' | 'name' | 'description'> & {
    primaryDomain: Pick<StorefrontAPI.Domain, 'url'>;
    brand?: StorefrontAPI.Maybe<{
      logo?: StorefrontAPI.Maybe<{
        image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
      }>;
    }>;
  };
  menu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            >
          >;
        }
      >;
    }
  >;
};

export type FooterQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  footerMenuHandle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type FooterQuery = {
  menu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            >
          >;
        }
      >;
    }
  >;
};

export type GallerySettingsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type GallerySettingsQuery = {
  metaobject?: StorefrontAPI.Maybe<{
    address?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    hours?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    mapUrl?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    phone?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    announcement?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
  }>;
};

export type GarlandFieldsFragment = Pick<StorefrontAPI.Metaobject, 'handle'> & {
  name?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  kicker?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  season?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  theme?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  intro?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  featured?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  order?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  strung_by?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  cover?: StorefrontAPI.Maybe<{
    reference?: StorefrontAPI.Maybe<{
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
    }>;
  }>;
  guest_curator?: StorefrontAPI.Maybe<{
    reference?: StorefrontAPI.Maybe<{
      fields: Array<Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>>;
      photo?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
        }>;
      }>;
    }>;
  }>;
  works?: StorefrontAPI.Maybe<{
    references?: StorefrontAPI.Maybe<{
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          | 'id'
          | 'handle'
          | 'title'
          | 'vendor'
          | 'productType'
          | 'availableForSale'
          | 'createdAt'
        > & {
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'altText' | 'url' | 'width' | 'height'
            >
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          artist?: StorefrontAPI.Maybe<{
            reference?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metaobject, 'handle'> & {
                displayName?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
                artistId?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
                showFirstCollector?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
              }
            >;
          }>;
          year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          availability?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          heightCm?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          mediums?: StorefrontAPI.Maybe<{
            references?: StorefrontAPI.Maybe<{
              nodes: Array<{
                field?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
              }>;
            }>;
          }>;
          surface?: StorefrontAPI.Maybe<{
            reference?: StorefrontAPI.Maybe<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
          framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
          readyToHang?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          whereItSits?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          indoorsOutdoors?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          materialFinish?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
        }
      >;
    }>;
  }>;
};

export type GarlandsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type GarlandsQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'handle'> & {
        name?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        kicker?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        season?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        theme?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        intro?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        featured?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        order?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        strung_by?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        cover?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
          }>;
        }>;
        guest_curator?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            fields: Array<Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>>;
            photo?: StorefrontAPI.Maybe<{
              reference?: StorefrontAPI.Maybe<{
                image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
              }>;
            }>;
          }>;
        }>;
        works?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<
              Pick<
                StorefrontAPI.Product,
                | 'id'
                | 'handle'
                | 'title'
                | 'vendor'
                | 'productType'
                | 'availableForSale'
                | 'createdAt'
              > & {
                featuredImage?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'id' | 'altText' | 'url' | 'width' | 'height'
                  >
                >;
                priceRange: {
                  minVariantPrice: Pick<
                    StorefrontAPI.MoneyV2,
                    'amount' | 'currencyCode'
                  >;
                };
                artist?: StorefrontAPI.Maybe<{
                  reference?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metaobject, 'handle'> & {
                      displayName?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.MetaobjectField, 'value'>
                      >;
                      artistId?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.MetaobjectField, 'value'>
                      >;
                      showFirstCollector?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.MetaobjectField, 'value'>
                      >;
                    }
                  >;
                }>;
                year?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                availability?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                heightCm?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                widthCm?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                depthCm?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                mediums?: StorefrontAPI.Maybe<{
                  references?: StorefrontAPI.Maybe<{
                    nodes: Array<{
                      field?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.MetaobjectField, 'value'>
                      >;
                    }>;
                  }>;
                }>;
                surface?: StorefrontAPI.Maybe<{
                  reference?: StorefrontAPI.Maybe<{
                    field?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }>;
                }>;
                framed?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                rarity?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                readyToHang?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                whereItSits?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                indoorsOutdoors?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
                materialFinish?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'value'>
                >;
              }
            >;
          }>;
        }>;
      }
    >;
  };
};

export type GarlandQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type GarlandQuery = {
  metaobject?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metaobject, 'handle'> & {
      name?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      kicker?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      season?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      theme?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      intro?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      featured?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      order?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      strung_by?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      cover?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
        }>;
      }>;
      guest_curator?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          fields: Array<Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>>;
          photo?: StorefrontAPI.Maybe<{
            reference?: StorefrontAPI.Maybe<{
              image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
            }>;
          }>;
        }>;
      }>;
      works?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<
            Pick<
              StorefrontAPI.Product,
              | 'id'
              | 'handle'
              | 'title'
              | 'vendor'
              | 'productType'
              | 'availableForSale'
              | 'createdAt'
            > & {
              featuredImage?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'id' | 'altText' | 'url' | 'width' | 'height'
                >
              >;
              priceRange: {
                minVariantPrice: Pick<
                  StorefrontAPI.MoneyV2,
                  'amount' | 'currencyCode'
                >;
              };
              artist?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metaobject, 'handle'> & {
                    displayName?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                    artistId?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                    showFirstCollector?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }
                >;
              }>;
              year?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              availability?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              heightCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              widthCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              depthCm?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              mediums?: StorefrontAPI.Maybe<{
                references?: StorefrontAPI.Maybe<{
                  nodes: Array<{
                    field?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MetaobjectField, 'value'>
                    >;
                  }>;
                }>;
              }>;
              surface?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<{
                  field?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                }>;
              }>;
              framed?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              rarity?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              readyToHang?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              whereItSits?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              indoorsOutdoors?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              materialFinish?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
            }
          >;
        }>;
      }>;
    }
  >;
};

export type KindsWithWorkQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type KindsWithWorkQuery = {
  paintings: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>};
  drawings: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>};
  sculpture: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>};
  textile: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>};
};

export type HelpQuickLinksQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type HelpQuickLinksQuery = {
  metaobjects: {
    nodes: Array<{
      title?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      line?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      link?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      icon?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      order?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    }>;
  };
};

export type TradeQuestionsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type TradeQuestionsQuery = {
  metaobjects: {
    nodes: Array<{
      question?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      answer?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      order?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    }>;
  };
};

export type SocialLinksQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type SocialLinksQuery = {
  metaobjects: {
    nodes: Array<{
      network?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      profile_url?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      shown?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      order?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    }>;
  };
};

export type SiteWelcomeQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type SiteWelcomeQuery = {
  metaobjects: {
    nodes: Array<{
      on?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      delay_seconds?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      eyebrow?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      heading?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      text?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      email_placeholder?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      button_label?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      dismiss_label?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      thanks_heading?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      thanks_text?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
    }>;
  };
};

export type StudioNotesQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type StudioNotesQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'id'> & {
        order?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        kicker?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        title?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        lines?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        link_label?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        link?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        photo?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
          }>;
        }>;
      }
    >;
  };
};

export type PageSectionsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type PageSectionsQuery = {
  metaobjects: {
    nodes: Array<{
      page?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      section?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      eyebrow?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      heading?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      intro?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      button_label?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      button_link?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      shown?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      space_above?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      space_below?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
    }>;
  };
};

export type PageOrderQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type PageOrderQuery = {
  metaobjects: {
    nodes: Array<{
      page?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      sections?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<{
            section?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }>;
    }>;
  };
};

export type FooterMenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'title' | 'url'
>;

export type FooterMenusQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type FooterMenusQuery = {
  gallery?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'id' | 'title' | 'url'>>;
  }>;
  buying?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'id' | 'title' | 'url'>>;
  }>;
  professionals?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'id' | 'title' | 'url'>>;
  }>;
  shop: {primaryDomain: Pick<StorefrontAPI.Domain, 'url'>};
};

export type MainMenuQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type MainMenuQuery = {
  menu?: StorefrontAPI.Maybe<{
    items: Array<
      Pick<StorefrontAPI.MenuItem, 'id' | 'title' | 'url'> & {
        items: Array<
          Pick<StorefrontAPI.MenuItem, 'id' | 'title' | 'url'> & {
            items: Array<Pick<StorefrontAPI.MenuItem, 'id' | 'title' | 'url'>>;
          }
        >;
      }
    >;
  }>;
  shop: {primaryDomain: Pick<StorefrontAPI.Domain, 'url'>};
};

export type NewestWorksQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type NewestWorksQuery = {
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'handle' | 'title' | 'vendor' | 'productType' | 'availableForSale'
      > & {
        featuredImage?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Image, 'url' | 'altText'>
        >;
        artist?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            displayName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }
    >;
  };
};

export type SearchCorpusQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  after?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
}>;

export type SearchCorpusQuery = {
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        | 'description'
        | 'tags'
        | 'id'
        | 'handle'
        | 'title'
        | 'vendor'
        | 'productType'
        | 'availableForSale'
        | 'createdAt'
      > & {
        traditions?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        styles?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        subjects?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        colours?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              swatch?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        surface?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
        category?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
        note?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        moods?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        occasions?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        seasons?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        oldWay?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        lamp?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        version?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        city?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        artist?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              displayName?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              artistId?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              showFirstCollector?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }
          >;
        }>;
        year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        availability?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        mediums?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        readyToHang?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        whereItSits?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        indoorsOutdoors?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        materialFinish?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
      }
    >;
    pageInfo: Pick<StorefrontAPI.PageInfo, 'hasNextPage' | 'endCursor'>;
  };
};

export type SearchArtistsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type SearchArtistsQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'handle'> & {
        displayName?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        city?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        biography?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        statement?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        state?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }
    >;
  };
};

export type SiteContentQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type SiteContentQuery = {
  topLine?: StorefrontAPI.Maybe<{
    text?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    short_text?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
    link_label?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
    link?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  }>;
  footer?: StorefrontAPI.Maybe<{
    tagline?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    venture_line?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
    chips?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    contact_email?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
    help_label?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
    help_line?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
    follow_heading?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
    copyright?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MetaobjectField, 'value'>
    >;
  }>;
};

export type JournalQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  first: StorefrontAPI.Scalars['Int']['input'];
}>;

export type JournalQuery = {
  blog?: StorefrontAPI.Maybe<{
    articles: {
      nodes: Array<
        Pick<
          StorefrontAPI.Article,
          'handle' | 'title' | 'excerpt' | 'tags' | 'contentHtml'
        > & {
          authorV2?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ArticleAuthor, 'name'>
          >;
          image?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Image, 'url' | 'altText' | 'width' | 'height'>
          >;
        }
      >;
    };
  }>;
};

export type CloseLookQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CloseLookQuery = {
  metaobjects: {
    nodes: Array<{
      spots?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      work?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Product, 'handle' | 'title'> & {
            featuredImage?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url' | 'altText' | 'width' | 'height'>
            >;
            medium?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            artist?: StorefrontAPI.Maybe<{
              reference?: StorefrontAPI.Maybe<{
                field?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
              }>;
            }>;
          }
        >;
      }>;
    }>;
  };
};

export type ArtistQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  handle: StorefrontAPI.MetaobjectHandleInput;
}>;

export type ArtistQuery = {
  metaobject?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metaobject, 'handle'> & {
      displayName?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      artistId?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      biography?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      statement?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      city?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      verified?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      state?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          field?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MetaobjectField, 'value'>
          >;
        }>;
      }>;
      portrait?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          image?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Image, 'url' | 'altText' | 'width' | 'height'>
          >;
        }>;
      }>;
      exhibitions?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      traditions?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }>;
      studio?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<{
            image?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url' | 'altText'>
            >;
          }>;
        }>;
      }>;
    }
  >;
};

export type ArtistWorksQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  query?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
}>;

export type ArtistWorksQuery = {
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        | 'id'
        | 'handle'
        | 'title'
        | 'vendor'
        | 'productType'
        | 'availableForSale'
        | 'createdAt'
      > & {
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        artist?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              displayName?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              artistId?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              showFirstCollector?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }
          >;
        }>;
        year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        availability?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        mediums?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        surface?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
        framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        readyToHang?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        whereItSits?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        indoorsOutdoors?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        materialFinish?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
      }
    >;
  };
};

export type ArticleQueryVariables = StorefrontAPI.Exact<{
  articleHandle: StorefrontAPI.Scalars['String']['input'];
  blogHandle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ArticleQuery = {
  blog?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Blog, 'handle'> & {
      articleByHandle?: StorefrontAPI.Maybe<
        Pick<
          StorefrontAPI.Article,
          | 'handle'
          | 'title'
          | 'excerpt'
          | 'tags'
          | 'contentHtml'
          | 'publishedAt'
        > & {
          author?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ArticleAuthor, 'name'>
          >;
          image?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'altText' | 'url' | 'width' | 'height'
            >
          >;
          seo?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Seo, 'description' | 'title'>
          >;
        }
      >;
    }
  >;
};

export type BlogQueryVariables = StorefrontAPI.Exact<{
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  blogHandle: StorefrontAPI.Scalars['String']['input'];
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  last?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  startCursor?: StorefrontAPI.InputMaybe<
    StorefrontAPI.Scalars['String']['input']
  >;
  endCursor?: StorefrontAPI.InputMaybe<
    StorefrontAPI.Scalars['String']['input']
  >;
}>;

export type BlogQuery = {
  blog?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Blog, 'title' | 'handle'> & {
      seo?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Seo, 'title' | 'description'>
      >;
      articles: {
        nodes: Array<
          Pick<
            StorefrontAPI.Article,
            'contentHtml' | 'handle' | 'id' | 'publishedAt' | 'title'
          > & {
            author?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.ArticleAuthor, 'name'>
            >;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'altText' | 'url' | 'width' | 'height'
              >
            >;
            blog: Pick<StorefrontAPI.Blog, 'handle'>;
          }
        >;
        pageInfo: Pick<
          StorefrontAPI.PageInfo,
          'hasPreviousPage' | 'hasNextPage' | 'endCursor' | 'startCursor'
        >;
      };
    }
  >;
};

export type ArticleItemFragment = Pick<
  StorefrontAPI.Article,
  'contentHtml' | 'handle' | 'id' | 'publishedAt' | 'title'
> & {
  author?: StorefrontAPI.Maybe<Pick<StorefrontAPI.ArticleAuthor, 'name'>>;
  image?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'altText' | 'url' | 'width' | 'height'>
  >;
  blog: Pick<StorefrontAPI.Blog, 'handle'>;
};

export type ArtworkCollectionQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  last?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  startCursor?: StorefrontAPI.InputMaybe<
    StorefrontAPI.Scalars['String']['input']
  >;
  endCursor?: StorefrontAPI.InputMaybe<
    StorefrontAPI.Scalars['String']['input']
  >;
}>;

export type ArtworkCollectionQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Collection,
      'id' | 'handle' | 'title' | 'description'
    > & {
      products: {
        nodes: Array<
          Pick<
            StorefrontAPI.Product,
            | 'id'
            | 'handle'
            | 'title'
            | 'vendor'
            | 'productType'
            | 'availableForSale'
            | 'createdAt'
          > & {
            featuredImage?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'altText' | 'url' | 'width' | 'height'
              >
            >;
            priceRange: {
              minVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
            };
            artist?: StorefrontAPI.Maybe<{
              reference?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metaobject, 'handle'> & {
                  displayName?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                  artistId?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                  showFirstCollector?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                }
              >;
            }>;
            year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
            availability?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            heightCm?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            widthCm?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            depthCm?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            mediums?: StorefrontAPI.Maybe<{
              references?: StorefrontAPI.Maybe<{
                nodes: Array<{
                  field?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                }>;
              }>;
            }>;
            surface?: StorefrontAPI.Maybe<{
              reference?: StorefrontAPI.Maybe<{
                field?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
              }>;
            }>;
            framed?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            rarity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            readyToHang?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            whereItSits?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            indoorsOutdoors?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            materialFinish?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
          }
        >;
        pageInfo: Pick<
          StorefrontAPI.PageInfo,
          'hasPreviousPage' | 'hasNextPage' | 'startCursor' | 'endCursor'
        >;
      };
    }
  >;
};

export type PageQueryVariables = StorefrontAPI.Exact<{
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
}>;

export type PageQuery = {
  page?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Page, 'handle' | 'id' | 'title' | 'body'> & {
      seo?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Seo, 'description' | 'title'>
      >;
    }
  >;
};

export type PolicyFragment = Pick<
  StorefrontAPI.ShopPolicy,
  'body' | 'handle' | 'id' | 'title' | 'url'
>;

export type PolicyQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  privacyPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  refundPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  shippingPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  termsOfService: StorefrontAPI.Scalars['Boolean']['input'];
}>;

export type PolicyQuery = {
  shop: {
    privacyPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    shippingPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    termsOfService?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    refundPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
  };
};

export type PolicyItemFragment = Pick<
  StorefrontAPI.ShopPolicy,
  'id' | 'title' | 'handle'
>;

export type PoliciesQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type PoliciesQuery = {
  shop: {
    privacyPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    shippingPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    termsOfService?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    refundPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    subscriptionPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicyWithDefault, 'id' | 'title' | 'handle'>
    >;
  };
};

export type ArtworkVariantFragment = Pick<
  StorefrontAPI.ProductVariant,
  'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
> & {
  compareAtPrice?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
  >;
  image?: StorefrontAPI.Maybe<
    {__typename: 'Image'} & Pick<
      StorefrontAPI.Image,
      'id' | 'url' | 'altText' | 'width' | 'height'
    >
  >;
  price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
  selectedOptions: Array<Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>>;
  unitPrice?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
  >;
};

export type FrameFieldsFragment = Pick<StorefrontAPI.Metaobject, 'handle'> & {
  styleName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  material?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  swatchColour?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MetaobjectField, 'value'>
  >;
  mouldingWidth?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MetaobjectField, 'value'>
  >;
  price?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
  cornerPhoto?: StorefrontAPI.Maybe<{
    reference?: StorefrontAPI.Maybe<{
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }>;
  }>;
};

export type ArtworkQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  selectedOptions:
    | Array<StorefrontAPI.SelectedOptionInput>
    | StorefrontAPI.SelectedOptionInput;
}>;

export type ArtworkQuery = {
  product?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Product,
      | 'id'
      | 'title'
      | 'vendor'
      | 'handle'
      | 'productType'
      | 'descriptionHtml'
      | 'description'
      | 'encodedVariantExistence'
      | 'encodedVariantAvailability'
    > & {
      images: {
        nodes: Array<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
      };
      media: {
        nodes: Array<
          | {__typename: 'ExternalVideo' | 'MediaImage' | 'Video'}
          | ({__typename: 'Model3d'} & Pick<
              StorefrontAPI.Model3d,
              'id' | 'alt' | 'mediaContentType'
            > & {
                sources: Array<
                  Pick<
                    StorefrontAPI.Model3dSource,
                    'url' | 'mimeType' | 'format' | 'filesize'
                  >
                >;
                previewImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
              })
        >;
      };
      options: Array<
        Pick<StorefrontAPI.ProductOption, 'name'> & {
          optionValues: Array<
            Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
              firstSelectableVariant?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.ProductVariant,
                  | 'availableForSale'
                  | 'id'
                  | 'sku'
                  | 'title'
                  | 'weight'
                  | 'weightUnit'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                  >;
                  image?: StorefrontAPI.Maybe<
                    {__typename: 'Image'} & Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                  product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  unitPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                  >;
                }
              >;
              swatch?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.ProductOptionValueSwatch, 'color'> & {
                  image?: StorefrontAPI.Maybe<{
                    previewImage?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url'>
                    >;
                  }>;
                }
              >;
            }
          >;
        }
      >;
      selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
        Pick<
          StorefrontAPI.ProductVariant,
          'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
        > & {
          compareAtPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          image?: StorefrontAPI.Maybe<
            {__typename: 'Image'} & Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
          selectedOptions: Array<
            Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
          >;
          unitPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
        }
      >;
      adjacentVariants: Array<
        Pick<
          StorefrontAPI.ProductVariant,
          'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
        > & {
          compareAtPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          image?: StorefrontAPI.Maybe<
            {__typename: 'Image'} & Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
          selectedOptions: Array<
            Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
          >;
          unitPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
        }
      >;
      seo: Pick<StorefrontAPI.Seo, 'description' | 'title'>;
      availability?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      artist?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metaobject, 'handle'> & {
            displayName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            city?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            state?: StorefrontAPI.Maybe<{
              reference?: StorefrontAPI.Maybe<{
                field?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MetaobjectField, 'value'>
                >;
              }>;
            }>;
            statement?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            oneLine?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
            portrait?: StorefrontAPI.Maybe<{
              reference?: StorefrontAPI.Maybe<{
                image?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'url' | 'altText' | 'width' | 'height'
                  >
                >;
              }>;
            }>;
          }
        >;
      }>;
      openToVersion?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      dispatchDays?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      voiceNote?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<
          | Pick<StorefrontAPI.GenericFile, 'url'>
          | {sources: Array<Pick<StorefrontAPI.VideoSource, 'url'>>}
        >;
      }>;
      voiceSubtitles?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<Pick<StorefrontAPI.GenericFile, 'url'>>;
      }>;
      year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      mediums?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }>;
      traditions?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
      }>;
      surface?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          field?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MetaobjectField, 'value'>
          >;
        }>;
      }>;
      artistNote?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      signed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      frameDetails?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      hasCertificate?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      shipsAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      readyToHang?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      hanging?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      materialFinish?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      base?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      whereItSits?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      indoorsOutdoors?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      care?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      packing?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      mediumLine?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      gstRate?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      artworkCategory?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          name?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MetaobjectField, 'value'>
          >;
          gstRate?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MetaobjectField, 'value'>
          >;
        }>;
      }>;
      framingAvailable?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      frameOverride?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              styleName?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              material?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              swatchColour?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              mouldingWidth?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              price?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              cornerPhoto?: StorefrontAPI.Maybe<{
                reference?: StorefrontAPI.Maybe<{
                  image?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Image, 'url' | 'altText'>
                  >;
                }>;
              }>;
            }
          >;
        }>;
      }>;
      frameSet?: StorefrontAPI.Maybe<{
        reference?: StorefrontAPI.Maybe<{
          name?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MetaobjectField, 'value'>
          >;
          frames?: StorefrontAPI.Maybe<{
            references?: StorefrontAPI.Maybe<{
              nodes: Array<
                Pick<StorefrontAPI.Metaobject, 'handle'> & {
                  styleName?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                  material?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                  swatchColour?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                  mouldingWidth?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                  price?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MetaobjectField, 'value'>
                  >;
                  cornerPhoto?: StorefrontAPI.Maybe<{
                    reference?: StorefrontAPI.Maybe<{
                      image?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.Image, 'url' | 'altText'>
                      >;
                    }>;
                  }>;
                }
              >;
            }>;
          }>;
        }>;
      }>;
    }
  >;
};

export type RelatedArtworksQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  query?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
  first: StorefrontAPI.Scalars['Int']['input'];
}>;

export type RelatedArtworksQuery = {
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        | 'id'
        | 'handle'
        | 'title'
        | 'vendor'
        | 'productType'
        | 'availableForSale'
        | 'createdAt'
      > & {
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        artist?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              displayName?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              artistId?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              showFirstCollector?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }
          >;
        }>;
        year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        availability?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        mediums?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        surface?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
        framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        readyToHang?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        whereItSits?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        indoorsOutdoors?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        materialFinish?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
      }
    >;
  };
};

export type StudioWorksQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  query?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
}>;

export type StudioWorksQuery = {
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        | 'id'
        | 'handle'
        | 'title'
        | 'vendor'
        | 'productType'
        | 'availableForSale'
        | 'createdAt'
      > & {
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        artist?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              displayName?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              artistId?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
              showFirstCollector?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }
          >;
        }>;
        year?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        availability?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        heightCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        widthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        depthCm?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        mediums?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<{
              field?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MetaobjectField, 'value'>
              >;
            }>;
          }>;
        }>;
        surface?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<{
            field?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MetaobjectField, 'value'>
            >;
          }>;
        }>;
        framed?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        rarity?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        readyToHang?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        whereItSits?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        indoorsOutdoors?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        materialFinish?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
      }
    >;
  };
};

export type ToldTraditionsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ToldTraditionsQuery = {
  metaobjects: {
    nodes: Array<{
      name?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      place?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
      lookFor?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MetaobjectField, 'value'>
      >;
      note?: StorefrontAPI.Maybe<Pick<StorefrontAPI.MetaobjectField, 'value'>>;
    }>;
  };
};

interface GeneratedQueryTypes {
  '#graphql\n  query Artists($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_artist", first: 250, sortKey: "id", reverse: true) {\n      nodes {\n        handle\n        displayName: field(key: "display_name") { value }\n        city: field(key: "city") { value }\n        statement: field(key: "statement") { value }\n        oneLine: field(key: "one_line") { value }\n        state: field(key: "state") {\n          reference { ... on Metaobject { field(key: "name") { value } } }\n        }\n        traditions: field(key: "traditions") {\n          references(first: 1) {\n            nodes { ... on Metaobject { field(key: "name") { value } } }\n          }\n        }\n        portrait: field(key: "portrait") {\n          reference {\n            ... on MediaImage { image { url altText width height } }\n          }\n        }\n      }\n    }\n  }\n': {
    return: ArtistsQuery;
    variables: ArtistsQueryVariables;
  };
  '#graphql\n  query HomeBanner($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_home_banner", first: 10) {\n      nodes {\n        id\n        order: field(key: "order") { value }\n        eyebrow: field(key: "eyebrow") { value }\n        headline: field(key: "headline") { value }\n        text: field(key: "text") { value }\n        button_1_label: field(key: "button_1_label") { value }\n        button_1_link: field(key: "button_1_link") { value }\n        button_2_label: field(key: "button_2_label") { value }\n        button_2_link: field(key: "button_2_link") { value }\n        background_colour: field(key: "background_colour") { value }\n        background_picture: field(key: "background_picture") {\n          reference { ... on MediaImage { image { url } } }\n        }\n        picture_position: field(key: "picture_position") { value }\n        dimming: field(key: "dimming") { value }\n        show_verified: field(key: "show_verified") { value }\n        front_work: field(key: "front_work") {\n          reference {\n            ... on Product {\n              handle\n              title\n              featuredImage { url }\n              # The maker\'s name, for the caption the previews put under the painting.\n              artist: metafield(namespace: "phulhaar", key: "artist") {\n                reference {\n                  ... on Metaobject {\n                    name: field(key: "display_name") { value }\n                  }\n                }\n              }\n            }\n          }\n        }\n        front_picture: field(key: "front_picture") {\n          reference { ... on MediaImage { image { url } } }\n        }\n        is_orbit: field(key: "is_orbit") { value }\n        orbit_latest: field(key: "orbit_latest") { value }\n        orbit_works: field(key: "orbit_works") {\n          references(first: 3) {\n            nodes {\n              ... on Product {\n                handle\n                title\n                featuredImage { url }\n                artist: metafield(namespace: "phulhaar", key: "artist") {\n                  reference {\n                    ... on Metaobject {\n                      name: field(key: "display_name") { value }\n                    }\n                  }\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: HomeBannerQuery;
    variables: HomeBannerQueryVariables;
  };
  '#graphql\n  fragment Shop on Shop {\n    id\n    name\n    description\n    primaryDomain {\n      url\n    }\n    brand {\n      logo {\n        image {\n          url\n        }\n      }\n    }\n  }\n  query Header(\n    $country: CountryCode\n    $headerMenuHandle: String!\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    shop {\n      ...Shop\n    }\n    menu(handle: $headerMenuHandle) {\n      ...Menu\n    }\n  }\n  #graphql\n  fragment MenuItem on MenuItem {\n    id\n    resourceId\n    tags\n    title\n    type\n    url\n  }\n  fragment ChildMenuItem on MenuItem {\n    ...MenuItem\n  }\n  fragment ParentMenuItem on MenuItem {\n    ...MenuItem\n    items {\n      ...ChildMenuItem\n    }\n  }\n  fragment Menu on Menu {\n    id\n    items {\n      ...ParentMenuItem\n    }\n  }\n\n': {
    return: HeaderQuery;
    variables: HeaderQueryVariables;
  };
  '#graphql\n  query Footer(\n    $country: CountryCode\n    $footerMenuHandle: String!\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    menu(handle: $footerMenuHandle) {\n      ...Menu\n    }\n  }\n  #graphql\n  fragment MenuItem on MenuItem {\n    id\n    resourceId\n    tags\n    title\n    type\n    url\n  }\n  fragment ChildMenuItem on MenuItem {\n    ...MenuItem\n  }\n  fragment ParentMenuItem on MenuItem {\n    ...MenuItem\n    items {\n      ...ChildMenuItem\n    }\n  }\n  fragment Menu on Menu {\n    id\n    items {\n      ...ParentMenuItem\n    }\n  }\n\n': {
    return: FooterQuery;
    variables: FooterQueryVariables;
  };
  '#graphql\n  query GallerySettings($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobject(handle: {type: "phulhaar_gallery", handle: "settings"}) {\n      address: field(key: "address") { value }\n      hours: field(key: "hours") { value }\n      mapUrl: field(key: "map_url") { value }\n      phone: field(key: "phone") { value }\n      announcement: field(key: "announcement") { value }\n    }\n  }\n': {
    return: GallerySettingsQuery;
    variables: GallerySettingsQueryVariables;
  };
  '#graphql\n  #graphql\n  #graphql\n  fragment ArtworkCard on Product {\n    id\n    handle\n    title\n    vendor\n    productType\n    availableForSale\n    createdAt\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    artist: metafield(namespace: "phulhaar", key: "artist") {\n      reference {\n        ... on Metaobject {\n          handle\n          displayName: field(key: "display_name") { value }\n          artistId: field(key: "artist_id") { value }\n          showFirstCollector: field(key: "show_first_collector") { value }\n        }\n      }\n    }\n    year: metafield(namespace: "phulhaar", key: "year") { value }\n    availability: metafield(namespace: "phulhaar", key: "availability") { value }\n    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n    mediums: metafield(namespace: "phulhaar", key: "mediums") {\n      references(first: 3) {\n        nodes {\n          ... on Metaobject { field(key: "name") { value } }\n        }\n      }\n    }\n    surface: metafield(namespace: "phulhaar", key: "surface") {\n      reference {\n        ... on Metaobject { field(key: "name") { value } }\n      }\n    }\n    framed: metafield(namespace: "phulhaar", key: "framed") { value }\n    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }\n    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n  }\n\n  fragment GarlandFields on Metaobject {\n    handle\n    name: field(key: "name") { value }\n    kicker: field(key: "kicker") { value }\n    season: field(key: "season") { value }\n    theme: field(key: "theme") { value }\n    intro: field(key: "intro") { value }\n    featured: field(key: "featured") { value }\n    order: field(key: "order") { value }\n    strung_by: field(key: "strung_by") { value }\n    cover: field(key: "cover") {\n      reference { ... on MediaImage { image { url } } }\n    }\n    guest_curator: field(key: "guest_curator") {\n      reference {\n        ... on Metaobject {\n          fields { key value }\n          photo: field(key: "photo") {\n            reference { ... on MediaImage { image { url } } }\n          }\n        }\n      }\n    }\n    works: field(key: "works") {\n      references(first: 24) {\n        nodes { ...ArtworkCard }\n      }\n    }\n  }\n\n  query Garlands($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_garland", first: 24) {\n      nodes { ...GarlandFields }\n    }\n  }\n': {
    return: GarlandsQuery;
    variables: GarlandsQueryVariables;
  };
  '#graphql\n  #graphql\n  #graphql\n  fragment ArtworkCard on Product {\n    id\n    handle\n    title\n    vendor\n    productType\n    availableForSale\n    createdAt\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    artist: metafield(namespace: "phulhaar", key: "artist") {\n      reference {\n        ... on Metaobject {\n          handle\n          displayName: field(key: "display_name") { value }\n          artistId: field(key: "artist_id") { value }\n          showFirstCollector: field(key: "show_first_collector") { value }\n        }\n      }\n    }\n    year: metafield(namespace: "phulhaar", key: "year") { value }\n    availability: metafield(namespace: "phulhaar", key: "availability") { value }\n    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n    mediums: metafield(namespace: "phulhaar", key: "mediums") {\n      references(first: 3) {\n        nodes {\n          ... on Metaobject { field(key: "name") { value } }\n        }\n      }\n    }\n    surface: metafield(namespace: "phulhaar", key: "surface") {\n      reference {\n        ... on Metaobject { field(key: "name") { value } }\n      }\n    }\n    framed: metafield(namespace: "phulhaar", key: "framed") { value }\n    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }\n    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n  }\n\n  fragment GarlandFields on Metaobject {\n    handle\n    name: field(key: "name") { value }\n    kicker: field(key: "kicker") { value }\n    season: field(key: "season") { value }\n    theme: field(key: "theme") { value }\n    intro: field(key: "intro") { value }\n    featured: field(key: "featured") { value }\n    order: field(key: "order") { value }\n    strung_by: field(key: "strung_by") { value }\n    cover: field(key: "cover") {\n      reference { ... on MediaImage { image { url } } }\n    }\n    guest_curator: field(key: "guest_curator") {\n      reference {\n        ... on Metaobject {\n          fields { key value }\n          photo: field(key: "photo") {\n            reference { ... on MediaImage { image { url } } }\n          }\n        }\n      }\n    }\n    works: field(key: "works") {\n      references(first: 24) {\n        nodes { ...ArtworkCard }\n      }\n    }\n  }\n\n  query Garland($handle: String!, $country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobject(handle: {type: "phulhaar_garland", handle: $handle}) {\n      ...GarlandFields\n    }\n  }\n': {
    return: GarlandQuery;
    variables: GarlandQueryVariables;
  };
  '#graphql\n  query KindsWithWork($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    paintings: products(first: 1, query: "product_type:\'Painting\' AND available_for_sale:true") {\n      nodes { id }\n    }\n    drawings: products(first: 1, query: "product_type:\'Drawing\' AND available_for_sale:true") {\n      nodes { id }\n    }\n    sculpture: products(first: 1, query: "product_type:\'Sculpture\' AND available_for_sale:true") {\n      nodes { id }\n    }\n    textile: products(first: 1, query: "product_type:\'Textile & craft\' AND available_for_sale:true") {\n      nodes { id }\n    }\n  }\n': {
    return: KindsWithWorkQuery;
    variables: KindsWithWorkQueryVariables;
  };
  '#graphql\n  query HelpQuickLinks($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_help_quick_link", first: 10) {\n      nodes {\n        title: field(key: "title") { value }\n        line: field(key: "line") { value }\n        link: field(key: "link") { value }\n        icon: field(key: "icon") { value }\n        order: field(key: "order") { value }\n      }\n    }\n  }\n': {
    return: HelpQuickLinksQuery;
    variables: HelpQuickLinksQueryVariables;
  };
  '#graphql\n  query TradeQuestions($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_trade_question", first: 25) {\n      nodes {\n        question: field(key: "question") { value }\n        answer: field(key: "answer") { value }\n        order: field(key: "order") { value }\n      }\n    }\n  }\n': {
    return: TradeQuestionsQuery;
    variables: TradeQuestionsQueryVariables;
  };
  '#graphql\n  query SocialLinks($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_social_link", first: 10) {\n      nodes {\n        network: field(key: "network") { value }\n        profile_url: field(key: "profile_url") { value }\n        shown: field(key: "shown") { value }\n        order: field(key: "order") { value }\n      }\n    }\n  }\n': {
    return: SocialLinksQuery;
    variables: SocialLinksQueryVariables;
  };
  '#graphql\n  query SiteWelcome($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_site_welcome", first: 1) {\n      nodes {\n        on: field(key: "on") { value }\n        delay_seconds: field(key: "delay_seconds") { value }\n        eyebrow: field(key: "eyebrow") { value }\n        heading: field(key: "heading") { value }\n        text: field(key: "text") { value }\n        email_placeholder: field(key: "email_placeholder") { value }\n        button_label: field(key: "button_label") { value }\n        dismiss_label: field(key: "dismiss_label") { value }\n        thanks_heading: field(key: "thanks_heading") { value }\n        thanks_text: field(key: "thanks_text") { value }\n      }\n    }\n  }\n': {
    return: SiteWelcomeQuery;
    variables: SiteWelcomeQueryVariables;
  };
  '#graphql\n  query StudioNotes($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_home_studio_note", first: 6) {\n      nodes {\n        id\n        order: field(key: "order") { value }\n        kicker: field(key: "kicker") { value }\n        title: field(key: "title") { value }\n        lines: field(key: "lines") { value }\n        link_label: field(key: "link_label") { value }\n        link: field(key: "link") { value }\n        photo: field(key: "photo") {\n          reference { ... on MediaImage { image { url } } }\n        }\n      }\n    }\n  }\n': {
    return: StudioNotesQuery;
    variables: StudioNotesQueryVariables;
  };
  '#graphql\n  query PageSections($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_page_section", first: 100) {\n      nodes {\n        page: field(key: "page") { value }\n        section: field(key: "section") { value }\n        eyebrow: field(key: "eyebrow") { value }\n        heading: field(key: "heading") { value }\n        intro: field(key: "intro") { value }\n        button_label: field(key: "button_label") { value }\n        button_link: field(key: "button_link") { value }\n        shown: field(key: "shown") { value }\n        space_above: field(key: "space_above") { value }\n        space_below: field(key: "space_below") { value }\n      }\n    }\n  }\n': {
    return: PageSectionsQuery;
    variables: PageSectionsQueryVariables;
  };
  '#graphql\n  query PageOrder($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_page_order", first: 30) {\n      nodes {\n        page: field(key: "page") { value }\n        sections: field(key: "sections") {\n          references(first: 50) {\n            nodes {\n              ... on Metaobject {\n                section: field(key: "section") { value }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: PageOrderQuery;
    variables: PageOrderQueryVariables;
  };
  '#graphql\n  fragment FooterMenuItem on MenuItem {\n    id\n    title\n    url\n  }\n  query FooterMenus($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    gallery: menu(handle: "footer-gallery") {\n      items { ...FooterMenuItem }\n    }\n    buying: menu(handle: "footer-buying") {\n      items { ...FooterMenuItem }\n    }\n    professionals: menu(handle: "footer-professionals") {\n      items { ...FooterMenuItem }\n    }\n    shop {\n      primaryDomain { url }\n    }\n  }\n': {
    return: FooterMenusQuery;
    variables: FooterMenusQueryVariables;
  };
  '#graphql\n  query MainMenu($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    menu(handle: "main-menu") {\n      items {\n        id\n        title\n        url\n        items {\n          id\n          title\n          url\n          items {\n            id\n            title\n            url\n          }\n        }\n      }\n    }\n    shop {\n      primaryDomain { url }\n    }\n  }\n': {
    return: MainMenuQuery;
    variables: MainMenuQueryVariables;
  };
  '#graphql\n  query NewestWorks($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    products(first: 12, sortKey: CREATED_AT, reverse: true) {\n      nodes {\n        handle\n        title\n        vendor\n        productType\n        availableForSale\n        featuredImage { url altText }\n        artist: metafield(namespace: "phulhaar", key: "artist") {\n          reference {\n            ... on Metaobject {\n              displayName: field(key: "display_name") { value }\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: NewestWorksQuery;
    variables: NewestWorksQueryVariables;
  };
  '#graphql\n  query SearchCorpus($country: CountryCode, $language: LanguageCode, $after: String)\n  @inContext(country: $country, language: $language) {\n    products(first: 250, after: $after, sortKey: BEST_SELLING) {\n      nodes {\n        ...ArtworkCard\n        description\n        tags\n        traditions: metafield(namespace: "phulhaar", key: "traditions") { references(first: 10) { nodes { ... on Metaobject { field(key: "name") { value } } } } }\n        styles: metafield(namespace: "phulhaar", key: "styles") { references(first: 10) { nodes { ... on Metaobject { field(key: "name") { value } } } } }\n        subjects: metafield(namespace: "phulhaar", key: "subjects") { references(first: 10) { nodes { ... on Metaobject { field(key: "name") { value } } } } }\n        colours: metafield(namespace: "phulhaar", key: "colours") { references(first: 10) { nodes { ... on Metaobject { field(key: "name") { value } swatch: field(key: "swatch") { value } } } } }\n        surface: metafield(namespace: "phulhaar", key: "surface") { reference { ... on Metaobject { field(key: "name") { value } } } }\n        category: metafield(namespace: "phulhaar", key: "category") { reference { ... on Metaobject { field(key: "name") { value } } } }\n        note: metafield(namespace: "phulhaar", key: "artist_note") { value }\n        moods: metafield(namespace: "phulhaar", key: "moods") { value }\n        occasions: metafield(namespace: "phulhaar", key: "occasions") { value }\n        seasons: metafield(namespace: "phulhaar", key: "seasons") { value }\n        oldWay: metafield(namespace: "phulhaar", key: "made_old_way") { value }\n        lamp: metafield(namespace: "phulhaar", key: "keeps_colour_lamp") { value }\n        version: metafield(namespace: "phulhaar", key: "open_to_version") { value }\n        city: metafield(namespace: "phulhaar", key: "ships_from_city") { value }\n      }\n      pageInfo { hasNextPage endCursor }\n    }\n  }\n  #graphql\n  fragment ArtworkCard on Product {\n    id\n    handle\n    title\n    vendor\n    productType\n    availableForSale\n    createdAt\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    artist: metafield(namespace: "phulhaar", key: "artist") {\n      reference {\n        ... on Metaobject {\n          handle\n          displayName: field(key: "display_name") { value }\n          artistId: field(key: "artist_id") { value }\n          showFirstCollector: field(key: "show_first_collector") { value }\n        }\n      }\n    }\n    year: metafield(namespace: "phulhaar", key: "year") { value }\n    availability: metafield(namespace: "phulhaar", key: "availability") { value }\n    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n    mediums: metafield(namespace: "phulhaar", key: "mediums") {\n      references(first: 3) {\n        nodes {\n          ... on Metaobject { field(key: "name") { value } }\n        }\n      }\n    }\n    surface: metafield(namespace: "phulhaar", key: "surface") {\n      reference {\n        ... on Metaobject { field(key: "name") { value } }\n      }\n    }\n    framed: metafield(namespace: "phulhaar", key: "framed") { value }\n    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }\n    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n  }\n\n': {
    return: SearchCorpusQuery;
    variables: SearchCorpusQueryVariables;
  };
  '#graphql\n  query SearchArtists($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_artist", first: 250) {\n      nodes {\n        handle\n        displayName: field(key: "display_name") { value }\n        city: field(key: "city") { value }\n        biography: field(key: "biography") { value }\n        statement: field(key: "statement") { value }\n        state: field(key: "state") { reference { ... on Metaobject { field(key: "name") { value } } } }\n      }\n    }\n  }\n': {
    return: SearchArtistsQuery;
    variables: SearchArtistsQueryVariables;
  };
  '#graphql\n  query SiteContent($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    topLine: metaobject(handle: {type: "phulhaar_site_topline", handle: "top-line"}) {\n      text: field(key: "text") { value }\n      short_text: field(key: "short_text") { value }\n      link_label: field(key: "link_label") { value }\n      link: field(key: "link") { value }\n    }\n    footer: metaobject(handle: {type: "phulhaar_footer", handle: "footer"}) {\n      tagline: field(key: "tagline") { value }\n      venture_line: field(key: "venture_line") { value }\n      chips: field(key: "chips") { value }\n      contact_email: field(key: "contact_email") { value }\n      help_label: field(key: "help_label") { value }\n      help_line: field(key: "help_line") { value }\n      follow_heading: field(key: "follow_heading") { value }\n      copyright: field(key: "copyright") { value }\n    }\n  }\n': {
    return: SiteContentQuery;
    variables: SiteContentQueryVariables;
  };
  '#graphql\n  query Journal(\n    $country: CountryCode\n    $language: LanguageCode\n    $first: Int!\n  ) @inContext(country: $country, language: $language) {\n    blog(handle: "news") {\n      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {\n        nodes {\n          handle\n          title\n          excerpt\n          tags\n          contentHtml\n          authorV2 { name }\n          image { url altText width height }\n        }\n      }\n    }\n  }\n': {
    return: JournalQuery;
    variables: JournalQueryVariables;
  };
  '#graphql\n  query CloseLook($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_close_look", first: 5, sortKey: "id", reverse: true) {\n      nodes {\n        spots: field(key: "spots") { value }\n        work: field(key: "work") {\n          reference {\n            ... on Product {\n              handle\n              title\n              featuredImage { url altText width height }\n              medium: metafield(namespace: "phulhaar", key: "medium_line") { value }\n              artist: metafield(namespace: "phulhaar", key: "artist") {\n                reference {\n                  ... on Metaobject { field(key: "display_name") { value } }\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: CloseLookQuery;
    variables: CloseLookQueryVariables;
  };
  '#graphql\n  query Artist(\n    $country: CountryCode\n    $language: LanguageCode\n    $handle: MetaobjectHandleInput!\n  ) @inContext(country: $country, language: $language) {\n    metaobject(handle: $handle) {\n      handle\n      displayName: field(key: "display_name") { value }\n      artistId: field(key: "artist_id") { value }\n      biography: field(key: "biography") { value }\n      statement: field(key: "statement") { value }\n      city: field(key: "city") { value }\n      verified: field(key: "pjk_verified") { value }\n      state: field(key: "state") {\n        reference { ... on Metaobject { field(key: "name") { value } } }\n      }\n      portrait: field(key: "portrait") {\n        reference { ... on MediaImage { image { url altText width height } } }\n      }\n      exhibitions: field(key: "exhibitions") { value }\n      traditions: field(key: "traditions") {\n        references(first: 1) {\n          nodes { ... on Metaobject { field(key: "name") { value } } }\n        }\n      }\n      studio: field(key: "studio_photos") {\n        references(first: 4) {\n          nodes { ... on MediaImage { image { url altText } } }\n        }\n      }\n    }\n  }\n': {
    return: ArtistQuery;
    variables: ArtistQueryVariables;
  };
  '#graphql\n  query ArtistWorks($country: CountryCode, $language: LanguageCode, $query: String)\n  @inContext(country: $country, language: $language) {\n    products(first: 50, query: $query, sortKey: CREATED_AT, reverse: true) {\n      nodes { ...ArtworkCard }\n    }\n  }\n  #graphql\n  fragment ArtworkCard on Product {\n    id\n    handle\n    title\n    vendor\n    productType\n    availableForSale\n    createdAt\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    artist: metafield(namespace: "phulhaar", key: "artist") {\n      reference {\n        ... on Metaobject {\n          handle\n          displayName: field(key: "display_name") { value }\n          artistId: field(key: "artist_id") { value }\n          showFirstCollector: field(key: "show_first_collector") { value }\n        }\n      }\n    }\n    year: metafield(namespace: "phulhaar", key: "year") { value }\n    availability: metafield(namespace: "phulhaar", key: "availability") { value }\n    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n    mediums: metafield(namespace: "phulhaar", key: "mediums") {\n      references(first: 3) {\n        nodes {\n          ... on Metaobject { field(key: "name") { value } }\n        }\n      }\n    }\n    surface: metafield(namespace: "phulhaar", key: "surface") {\n      reference {\n        ... on Metaobject { field(key: "name") { value } }\n      }\n    }\n    framed: metafield(namespace: "phulhaar", key: "framed") { value }\n    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }\n    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n  }\n\n': {
    return: ArtistWorksQuery;
    variables: ArtistWorksQueryVariables;
  };
  '#graphql\n  query Article(\n    $articleHandle: String!\n    $blogHandle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    blog(handle: $blogHandle) {\n      handle\n      articleByHandle(handle: $articleHandle) {\n        handle\n        title\n        excerpt\n        tags\n        contentHtml\n        publishedAt\n        author: authorV2 {\n          name\n        }\n        image {\n          id\n          altText\n          url\n          width\n          height\n        }\n        seo {\n          description\n          title\n        }\n      }\n    }\n  }\n': {
    return: ArticleQuery;
    variables: ArticleQueryVariables;
  };
  '#graphql\n  query Blog(\n    $language: LanguageCode\n    $blogHandle: String!\n    $first: Int\n    $last: Int\n    $startCursor: String\n    $endCursor: String\n  ) @inContext(language: $language) {\n    blog(handle: $blogHandle) {\n      title\n      handle\n      seo {\n        title\n        description\n      }\n      articles(\n        first: $first,\n        last: $last,\n        before: $startCursor,\n        after: $endCursor\n      ) {\n        nodes {\n          ...ArticleItem\n        }\n        pageInfo {\n          hasPreviousPage\n          hasNextPage\n          hasNextPage\n          endCursor\n          startCursor\n        }\n\n      }\n    }\n  }\n  fragment ArticleItem on Article {\n    author: authorV2 {\n      name\n    }\n    contentHtml\n    handle\n    id\n    image {\n      id\n      altText\n      url\n      width\n      height\n    }\n    publishedAt\n    title\n    blog {\n      handle\n    }\n  }\n': {
    return: BlogQuery;
    variables: BlogQueryVariables;
  };
  '#graphql\n  query ArtworkCollection(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n    $first: Int\n    $last: Int\n    $startCursor: String\n    $endCursor: String\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      id\n      handle\n      title\n      description\n      products(first: $first, last: $last, before: $startCursor, after: $endCursor) {\n        nodes { ...ArtworkCard }\n        pageInfo { hasPreviousPage hasNextPage startCursor endCursor }\n      }\n    }\n  }\n  #graphql\n  fragment ArtworkCard on Product {\n    id\n    handle\n    title\n    vendor\n    productType\n    availableForSale\n    createdAt\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    artist: metafield(namespace: "phulhaar", key: "artist") {\n      reference {\n        ... on Metaobject {\n          handle\n          displayName: field(key: "display_name") { value }\n          artistId: field(key: "artist_id") { value }\n          showFirstCollector: field(key: "show_first_collector") { value }\n        }\n      }\n    }\n    year: metafield(namespace: "phulhaar", key: "year") { value }\n    availability: metafield(namespace: "phulhaar", key: "availability") { value }\n    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n    mediums: metafield(namespace: "phulhaar", key: "mediums") {\n      references(first: 3) {\n        nodes {\n          ... on Metaobject { field(key: "name") { value } }\n        }\n      }\n    }\n    surface: metafield(namespace: "phulhaar", key: "surface") {\n      reference {\n        ... on Metaobject { field(key: "name") { value } }\n      }\n    }\n    framed: metafield(namespace: "phulhaar", key: "framed") { value }\n    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }\n    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n  }\n\n': {
    return: ArtworkCollectionQuery;
    variables: ArtworkCollectionQueryVariables;
  };
  '#graphql\n  query Page(\n    $language: LanguageCode,\n    $country: CountryCode,\n    $handle: String!\n  )\n  @inContext(language: $language, country: $country) {\n    page(handle: $handle) {\n      handle\n      id\n      title\n      body\n      seo {\n        description\n        title\n      }\n    }\n  }\n': {
    return: PageQuery;
    variables: PageQueryVariables;
  };
  '#graphql\n  fragment Policy on ShopPolicy {\n    body\n    handle\n    id\n    title\n    url\n  }\n  query Policy(\n    $country: CountryCode\n    $language: LanguageCode\n    $privacyPolicy: Boolean!\n    $refundPolicy: Boolean!\n    $shippingPolicy: Boolean!\n    $termsOfService: Boolean!\n  ) @inContext(language: $language, country: $country) {\n    shop {\n      privacyPolicy @include(if: $privacyPolicy) {\n        ...Policy\n      }\n      shippingPolicy @include(if: $shippingPolicy) {\n        ...Policy\n      }\n      termsOfService @include(if: $termsOfService) {\n        ...Policy\n      }\n      refundPolicy @include(if: $refundPolicy) {\n        ...Policy\n      }\n    }\n  }\n': {
    return: PolicyQuery;
    variables: PolicyQueryVariables;
  };
  '#graphql\n  fragment PolicyItem on ShopPolicy {\n    id\n    title\n    handle\n  }\n  query Policies ($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    shop {\n      privacyPolicy {\n        ...PolicyItem\n      }\n      shippingPolicy {\n        ...PolicyItem\n      }\n      termsOfService {\n        ...PolicyItem\n      }\n      refundPolicy {\n        ...PolicyItem\n      }\n      subscriptionPolicy {\n        id\n        title\n        handle\n      }\n    }\n  }\n': {
    return: PoliciesQuery;
    variables: PoliciesQueryVariables;
  };
  '#graphql\n  query Artwork(\n    $country: CountryCode\n    $handle: String!\n    $language: LanguageCode\n    $selectedOptions: [SelectedOptionInput!]!\n  ) @inContext(country: $country, language: $language) {\n    product(handle: $handle) {\n      id\n      title\n      vendor\n      handle\n      productType\n      descriptionHtml\n      description\n      encodedVariantExistence\n      encodedVariantAvailability\n      images(first: 8) {\n        nodes { id url altText width height }\n      }\n      # The 3D models the gallery has uploaded against this work, for AR (brief 10). One per\n      # frame style; the first is the unframed work. Empty until the models are generated at\n      # upload, which is PJK\'s side, and the page simply has no AR then.\n      media(first: 6) {\n        nodes {\n          __typename\n          ... on Model3d {\n            id\n            alt\n            mediaContentType\n            sources { url mimeType format filesize }\n            previewImage { url }\n          }\n        }\n      }\n      options {\n        name\n        optionValues {\n          name\n          firstSelectableVariant { ...ArtworkVariant }\n          swatch { color image { previewImage { url } } }\n        }\n      }\n      selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {\n        ...ArtworkVariant\n      }\n      adjacentVariants(selectedOptions: $selectedOptions) { ...ArtworkVariant }\n      seo { description title }\n      availability: metafield(namespace: "phulhaar", key: "availability") { value }\n      artist: metafield(namespace: "phulhaar", key: "artist") {\n        reference {\n          ... on Metaobject {\n            handle\n            displayName: field(key: "display_name") { value }\n            city: field(key: "city") { value }\n            state: field(key: "state") {\n              reference { ... on Metaobject { field(key: "name") { value } } }\n            }\n            statement: field(key: "statement") { value }\n            oneLine: field(key: "one_line") { value }\n            portrait: field(key: "portrait") {\n              reference { ... on MediaImage { image { url altText width height } } }\n            }\n          }\n        }\n      }\n      openToVersion: metafield(namespace: "phulhaar", key: "open_to_version") { value }\n      dispatchDays: metafield(namespace: "phulhaar", key: "dispatch_days") { value }\n      voiceNote: metafield(namespace: "phulhaar", key: "voice_note") {\n        reference {\n          ... on GenericFile { url }\n          ... on Video { sources { url } }\n        }\n      }\n      voiceSubtitles: metafield(namespace: "phulhaar", key: "voice_subtitles") {\n        reference { ... on GenericFile { url } }\n      }\n      year: metafield(namespace: "phulhaar", key: "year") { value }\n      heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n      widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n      depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n      mediums: metafield(namespace: "phulhaar", key: "mediums") {\n        references(first: 5) { nodes { ... on Metaobject { field(key: "name") { value } } } }\n      }\n      traditions: metafield(namespace: "phulhaar", key: "traditions") {\n        references(first: 5) { nodes { ... on Metaobject { field(key: "name") { value } } } }\n      }\n      surface: metafield(namespace: "phulhaar", key: "surface") {\n        reference { ... on Metaobject { field(key: "name") { value } } }\n      }\n      artistNote: metafield(namespace: "phulhaar", key: "artist_note") { value }\n      signed: metafield(namespace: "phulhaar", key: "signed") { value }\n      framed: metafield(namespace: "phulhaar", key: "framed") { value }\n      frameDetails: metafield(namespace: "phulhaar", key: "frame_details") { value }\n      hasCertificate: metafield(namespace: "phulhaar", key: "has_certificate") { value }\n      shipsAs: metafield(namespace: "phulhaar", key: "ships_as") { value }\n      readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n      hanging: metafield(namespace: "phulhaar", key: "hanging") { value }\n      materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n      base: metafield(namespace: "phulhaar", key: "base") { value }\n      whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n      indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n      care: metafield(namespace: "phulhaar", key: "care") { value }\n      packing: metafield(namespace: "phulhaar", key: "packing") { value }\n      mediumLine: metafield(namespace: "phulhaar", key: "medium_line") { value }\n      gstRate: metafield(namespace: "phulhaar", key: "gst_rate") { value }\n      artworkCategory: metafield(namespace: "phulhaar", key: "category") {\n        reference {\n          ... on Metaobject {\n            name: field(key: "name") { value }\n            gstRate: field(key: "gst_rate") { value }\n          }\n        }\n      }\n      framingAvailable: metafield(namespace: "phulhaar", key: "framing_available") { value }\n      frameOverride: metafield(namespace: "phulhaar", key: "frame_override") {\n        references(first: 10) { nodes { ...FrameFields } }\n      }\n      frameSet: metafield(namespace: "phulhaar", key: "frame_set") {\n        reference {\n          ... on Metaobject {\n            name: field(key: "name") { value }\n            frames: field(key: "frames") {\n              references(first: 10) { nodes { ...FrameFields } }\n            }\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment ArtworkVariant on ProductVariant {\n    availableForSale\n    compareAtPrice { amount currencyCode }\n    id\n    image { __typename id url altText width height }\n    price { amount currencyCode }\n    product { title handle }\n    selectedOptions { name value }\n    sku\n    title\n    weight\n    weightUnit\n    unitPrice { amount currencyCode }\n  }\n\n  #graphql\n  fragment FrameFields on Metaobject {\n    handle\n    styleName: field(key: "style_name") { value }\n    material: field(key: "material") { value }\n    swatchColour: field(key: "swatch_colour") { value }\n    mouldingWidth: field(key: "moulding_width") { value }\n    price: field(key: "price") { value }\n    cornerPhoto: field(key: "corner_photo") {\n      reference {\n        ... on MediaImage { image { url altText } }\n      }\n    }\n  }\n\n': {
    return: ArtworkQuery;
    variables: ArtworkQueryVariables;
  };
  '#graphql\n  query RelatedArtworks($country: CountryCode, $language: LanguageCode, $query: String, $first: Int!)\n  @inContext(country: $country, language: $language) {\n    products(first: $first, query: $query, sortKey: BEST_SELLING) {\n      nodes { ...ArtworkCard }\n    }\n  }\n  #graphql\n  fragment ArtworkCard on Product {\n    id\n    handle\n    title\n    vendor\n    productType\n    availableForSale\n    createdAt\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    artist: metafield(namespace: "phulhaar", key: "artist") {\n      reference {\n        ... on Metaobject {\n          handle\n          displayName: field(key: "display_name") { value }\n          artistId: field(key: "artist_id") { value }\n          showFirstCollector: field(key: "show_first_collector") { value }\n        }\n      }\n    }\n    year: metafield(namespace: "phulhaar", key: "year") { value }\n    availability: metafield(namespace: "phulhaar", key: "availability") { value }\n    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n    mediums: metafield(namespace: "phulhaar", key: "mediums") {\n      references(first: 3) {\n        nodes {\n          ... on Metaobject { field(key: "name") { value } }\n        }\n      }\n    }\n    surface: metafield(namespace: "phulhaar", key: "surface") {\n      reference {\n        ... on Metaobject { field(key: "name") { value } }\n      }\n    }\n    framed: metafield(namespace: "phulhaar", key: "framed") { value }\n    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }\n    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n  }\n\n': {
    return: RelatedArtworksQuery;
    variables: RelatedArtworksQueryVariables;
  };
  '#graphql\n  query StudioWorks($country: CountryCode, $language: LanguageCode, $query: String)\n  @inContext(country: $country, language: $language) {\n    products(first: 100, query: $query, sortKey: CREATED_AT, reverse: true) {\n      nodes { ...ArtworkCard }\n    }\n  }\n  #graphql\n  fragment ArtworkCard on Product {\n    id\n    handle\n    title\n    vendor\n    productType\n    availableForSale\n    createdAt\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    artist: metafield(namespace: "phulhaar", key: "artist") {\n      reference {\n        ... on Metaobject {\n          handle\n          displayName: field(key: "display_name") { value }\n          artistId: field(key: "artist_id") { value }\n          showFirstCollector: field(key: "show_first_collector") { value }\n        }\n      }\n    }\n    year: metafield(namespace: "phulhaar", key: "year") { value }\n    availability: metafield(namespace: "phulhaar", key: "availability") { value }\n    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }\n    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }\n    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }\n    mediums: metafield(namespace: "phulhaar", key: "mediums") {\n      references(first: 3) {\n        nodes {\n          ... on Metaobject { field(key: "name") { value } }\n        }\n      }\n    }\n    surface: metafield(namespace: "phulhaar", key: "surface") {\n      reference {\n        ... on Metaobject { field(key: "name") { value } }\n      }\n    }\n    framed: metafield(namespace: "phulhaar", key: "framed") { value }\n    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }\n    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }\n    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }\n    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }\n    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }\n  }\n\n': {
    return: StudioWorksQuery;
    variables: StudioWorksQueryVariables;
  };
  '#graphql\n  query ToldTraditions($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    metaobjects(type: "phulhaar_tradition", first: 60) {\n      nodes {\n        name: field(key: "name") { value }\n        place: field(key: "place") { value }\n        lookFor: field(key: "look_for") { value }\n        note: field(key: "note") { value }\n      }\n    }\n  }\n': {
    return: ToldTraditionsQuery;
    variables: ToldTraditionsQueryVariables;
  };
}

interface GeneratedMutationTypes {}

declare module '@shopify/hydrogen' {
  interface StorefrontQueries extends GeneratedQueryTypes {}
  interface StorefrontMutations extends GeneratedMutationTypes {}
}
