import type { Schema, Struct } from '@strapi/strapi';

export interface GameFeature extends Struct.ComponentSchema {
  collectionName: 'components_game_features';
  info: {
    description: 'Point fort du gameplay (section \u00AB Caract\u00E9ristiques \u00BB)';
    displayName: 'Caract\u00E9ristique';
    icon: 'star';
  };
  attributes: {
    description: Schema.Attribute.Text &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 300;
      }>;
    title: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 80;
      }>;
  };
}

export interface GameStoreLink extends Struct.ComponentSchema {
  collectionName: 'components_game_store_links';
  info: {
    description: 'Page du jeu sur une boutique. URL vide = \u00AB Bient\u00F4t disponible \u00BB';
    displayName: 'Lien boutique';
    icon: 'shoppingCart';
  };
  attributes: {
    platform: Schema.Attribute.Enumeration<
      ['steam', 'epic-games', 'xbox', 'playstation', 'nintendo-eshop', 'google-play', 'app-store']
    > &
      Schema.Attribute.Required;
    url: Schema.Attribute.String;
  };
}

export interface GameTag extends Struct.ComponentSchema {
  collectionName: 'components_game_tags';
  info: {
    description: 'Genre ou mot-cl\u00E9 (Aventure, Exploration\u2026)';
    displayName: 'Genre';
    icon: 'hashtag';
  };
  attributes: {
    label: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40;
      }>;
  };
}

export interface GameTechInfo extends Struct.ComponentSchema {
  collectionName: 'components_game_tech_infos';
  info: {
    description: 'Bloc \u00AB Infos techniques \u00BB de la fiche jeu';
    displayName: 'Infos techniques';
    icon: 'cog';
  };
  attributes: {
    developer: Schema.Attribute.String & Schema.Attribute.DefaultTo<'Celtic Edge'>;
    languages: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 120;
      }>;
    platforms: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 120;
      }>;
    publisher: Schema.Attribute.String & Schema.Attribute.DefaultTo<'Celtic Edge'>;
  };
}

export interface GameVideoLink extends Struct.ComponentSchema {
  collectionName: 'components_game_video_links';
  info: {
    description: 'Lien YouTube ou Vimeo affich\u00E9 dans la galerie du jeu';
    displayName: 'Vid\u00E9o en ligne';
    icon: 'play';
  };
  attributes: {
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface LegalSection extends Struct.ComponentSchema {
  collectionName: 'components_legal_sections';
  info: {
    description: "Section d'une page l\u00E9gale (appara\u00EEt dans le sommaire)";
    displayName: 'Section';
    icon: 'file';
  };
  attributes: {
    content: Schema.Attribute.RichText & Schema.Attribute.Required;
    title: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 120;
      }>;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    description: 'Balises meta et image de partage (Open Graph)';
    displayName: 'SEO';
    icon: 'search';
  };
  attributes: {
    metaDescription: Schema.Attribute.Text &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 60;
      }>;
    shareImage: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedSocialLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_social_links';
  info: {
    description: 'Portfolio ou r\u00E9seau social';
    displayName: 'Lien social';
    icon: 'link';
  };
  attributes: {
    platform: Schema.Attribute.Enumeration<
      [
        'portfolio',
        'linkedin',
        'instagram',
        'facebook',
        'x',
        'bluesky',
        'tiktok',
        'reddit',
        'github',
      ]
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'portfolio'>;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'game.feature': GameFeature;
      'game.store-link': GameStoreLink;
      'game.tag': GameTag;
      'game.tech-info': GameTechInfo;
      'game.video-link': GameVideoLink;
      'legal.section': LegalSection;
      'shared.seo': SharedSeo;
      'shared.social-link': SharedSocialLink;
    }
  }
}
